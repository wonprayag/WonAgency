import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  NotFoundException,
  BadRequestException,
  OnModuleInit,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  UserEntity,
  SignatureRequestEntity,
} from '../database/schemas/index.js';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { EmailService } from '../mail/email.service.js';

const ALL_MODULES = [
  'dashboard',
  'attendance',
  'projects',
  'members',
  'voting',
  'ideation',
  'funds',
];

@Injectable()
export class AuthService implements OnModuleInit {
  constructor(
    @InjectModel(UserEntity.name) private userModel: Model<UserEntity>,
    @InjectModel(SignatureRequestEntity.name)
    private sigRequestModel: Model<SignatureRequestEntity>,
    private jwtService: JwtService,
    private emailService: EmailService,
  ) {}

  async onModuleInit() {
    await this.seedUsersIfEmpty();
  }

  /**
   * Initializes users in MongoDB if the collection is empty.
   * All credentials, roles, and accessible modules are stored directly in MongoDB.
   */
  async seedUsersIfEmpty() {
    try {
      const count = await this.userModel.countDocuments();
      if (count === 0) {
        const seedEmail = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
        const seedPass = process.env.SEED_ADMIN_PASSWORD?.trim();
        const seedName = process.env.SEED_ADMIN_NAME?.trim() || 'Agency Admin';
        if (!seedEmail || !seedPass) {
          console.log('ℹ️ No users in database and SEED_ADMIN_EMAIL/SEED_ADMIN_PASSWORD not set; skipping auto-seed.');
          return;
        }
        const adminHash = await bcrypt.hash(seedPass, 10);
        const dept = 'Executive';
        await this.userModel.insertMany([
          {
            email: seedEmail,
            passwordHash: adminHash,
            name: seedName,
            role: 'SUPER_ADMIN',
            sparkBalance: 0.0,
            eidNumber: this.formatMncId('1', new Date(), dept),
            department: dept,
            allowedModules: ALL_MODULES,
          },
        ]);
        console.log('✅ Initial admin account provisioned from environment config.');
      } else {
        // Ensure existing users have allowedModules set if they were seeded before this update
        await this.userModel.updateMany(
          { allowedModules: { $exists: false } },
          { $set: { allowedModules: ALL_MODULES } },
        );
        // Normalize legacy IDs (e.g. containing '-' or missing department letters) to WON<YY><DEPT2><SEQ3>
        const usersToNormalize = await this.userModel.find({
          $or: [{ eidNumber: /-/ }, { eidNumber: /^WON\d{6}$/ }],
        }).exec();
        for (const u of usersToNormalize) {
          const joinedAt: Date = (u as any).createdAt
            ? new Date((u as any).createdAt)
            : u._id.getTimestamp();
          u.eidNumber = this.formatMncId(u.eidNumber, joinedAt, u.department);
          await u.save();
        }
      }
    } catch (err: any) {
      console.error('Failed to initialize MongoDB users:', err.message);
    }
  }

  /**
   * Authenticates user directly against MongoDB database records.
   * Returns accessible modules / permissions.
   */
  async login(email: string, pass: string) {
    if (!email || !pass) {
      throw new BadRequestException('Email and password are required');
    }

    const cleanEmail = email.trim().toLowerCase();
    const user = await this.userModel.findOne({ email: cleanEmail });

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const isMatch = await bcrypt.compare(pass, user.passwordHash);
    if (!isMatch) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const modules =
      user.allowedModules && user.allowedModules.length > 0
        ? user.allowedModules
        : ALL_MODULES;

    const payload = {
      sub: user._id.toString(),
      email: user.email,
      role: user.role,
      name: user.name,
      eid: user.eidNumber,
      allowedModules: modules,
    };

    return {
      accessToken: this.jwtService.sign(payload),
      user: {
        id: user._id.toString(),
        email: user.email,
        name: user.name,
        role: user.role,
        sparkBalance: user.sparkBalance,
        eidNumber: user.eidNumber,
        department: user.department,
        bio: user.bio || '',
        allowedModules: modules,
        socialLinks: user.socialLinks || [],
        signatureDataUrl: user.signatureDataUrl || '',
      },
    };
  }

  private hashResetToken(token: string): string {
    return crypto.createHash('sha256').update(token.trim()).digest('hex');
  }

  async forgotPassword(email: string) {
    const cleanEmail = (email || '').trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      throw new BadRequestException('Please enter a valid email address');
    }
    const user = await this.userModel.findOne({ email: cleanEmail });
    if (!user) {
      throw new NotFoundException('No account found with that email');
    }

    const code = crypto.randomInt(100000, 1000000).toString();
    const tokenHash = this.hashResetToken(code);
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    await this.userModel.updateOne(
      { _id: user._id },
      { $set: { resetTokenHash: tokenHash, resetTokenExpiresAt: expiresAt } },
    );

    await this.emailService.sendPasswordResetEmail(user.email, code, user.name);
    return {
      ok: true,
      message: `Password reset link & code sent to ${user.email}.`,
    };
  }

  async verifyResetToken(email: string, token: string) {
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanToken = (token || '').trim();
    if (!cleanEmail || !cleanToken) {
      return { valid: false, message: 'Invalid or missing password reset link.' };
    }
    const tokenHash = this.hashResetToken(cleanToken);
    const user = await this.userModel.findOne({
      email: cleanEmail,
      resetTokenHash: tokenHash,
      resetTokenExpiresAt: { $gt: new Date() },
    });
    if (!user) {
      return {
        valid: false,
        message: 'This password reset link has expired or has already been used.',
      };
    }
    return { valid: true, email: user.email, name: user.name };
  }

  async resetPassword(email: string, code: string, newPass: string) {
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanCode = (code || '').trim();
    if (!cleanEmail || !cleanCode) {
      throw new BadRequestException('Reset link or code is missing.');
    }
    if (!newPass || newPass.length < 6) {
      throw new BadRequestException('New password must be at least 6 characters');
    }

    const tokenHash = this.hashResetToken(cleanCode);
    const user = await this.userModel.findOne({
      email: cleanEmail,
      resetTokenHash: tokenHash,
      resetTokenExpiresAt: { $gt: new Date() },
    });
    if (!user) {
      throw new BadRequestException('This reset link is invalid, expired, or has already been used.');
    }

    const isSamePassword = await bcrypt.compare(newPass, user.passwordHash);
    if (isSamePassword) {
      throw new BadRequestException('New password must be different from your current password.');
    }

    const newHash = await bcrypt.hash(newPass, 10);
    const updated = await this.userModel.findOneAndUpdate(
      {
        _id: user._id,
        resetTokenHash: tokenHash,
        resetTokenExpiresAt: { $gt: new Date() },
      },
      {
        $set: { passwordHash: newHash },
        $unset: { resetTokenHash: '', resetTokenExpiresAt: '' },
      },
      { new: true },
    );

    if (!updated) {
      throw new BadRequestException('This reset link has expired or has already been used.');
    }

    return { ok: true, message: 'Password updated successfully. You can now log in with your new password.' };
  }

  private formatMncId(rawEid: string, joinedAt: Date, department = 'General'): string {
    const clean = (rawEid || '').trim().toUpperCase();
    if (/^WON\d{2}[A-Z]{2}\d{3,}$/.test(clean)) return clean;
    const yy = String(joinedAt.getFullYear()).slice(-2);
    const deptLetters = (department || 'GN').replace(/[^a-zA-Z]/g, '').toUpperCase();
    const deptCode = (deptLetters.length >= 2 ? deptLetters.slice(0, 2) : `${deptLetters}X`).slice(0, 2);
    const digitsMatch = clean.match(/(\d+)$/);
    const seq = (digitsMatch ? digitsMatch[1] : '001').padStart(3, '0').slice(-3);
    return `WON${yy}${deptCode}${seq}`;
  }

  async verifyMemberByEid(eidOrId: string) {
    const clean = decodeURIComponent(eidOrId || '').trim();
    if (!clean) return { verified: false };
    const query: any = Types.ObjectId.isValid(clean)
      ? { $or: [{ _id: clean }, { eidNumber: new RegExp(`^${clean.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') }] }
      : { eidNumber: new RegExp(`^${clean.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') };
    const user = await this.userModel.findOne(query).exec();
    if (!user) return { verified: false, eidNumber: clean };
    const joinedAt: Date = (user as any).createdAt
      ? new Date((user as any).createdAt)
      : user._id.getTimestamp();
    const daysInAgency = Math.max(
      1,
      Math.floor((Date.now() - joinedAt.getTime()) / (1000 * 60 * 60 * 24)),
    );
    return {
      verified: true,
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      department: user.department || 'General Operations',
      eidNumber: user.eidNumber || user._id.toString(),
      bio: user.bio || '',
      joinedDate: joinedAt.toISOString().split('T')[0],
      daysInAgency,
      socialLinks: user.socialLinks || [],
    };
  }

  /**
   * Updates password directly in MongoDB.
   */
  async changePassword(email: string, currentPass: string, newPass: string) {
    if (!email || !currentPass || !newPass) {
      throw new BadRequestException('All fields are required');
    }

    if (newPass.length < 6) {
      throw new BadRequestException('New password must be at least 6 characters long');
    }

    const cleanEmail = email.trim().toLowerCase();
    const user = await this.userModel.findOne({ email: cleanEmail });

    if (!user) {
      throw new NotFoundException('User account not found in database');
    }

    const isMatch = await bcrypt.compare(currentPass, user.passwordHash);
    if (!isMatch) {
      throw new UnauthorizedException('Current password does not match records');
    }

    const newHash = await bcrypt.hash(newPass, 10);
    user.passwordHash = newHash;
    await user.save();

    return {
      success: true,
      message: 'Password updated successfully in MongoDB database.',
    };
  }

  /**
   * List all user credentials and scopes from MongoDB with mapped string IDs.
   */
  async getAllUsers() {
    const users = await this.userModel
      .find({}, { passwordHash: 0 })
      .sort({ createdAt: -1 })
      .exec();

    return users.map((u) => ({
      id: u._id.toString(),
      _id: u._id.toString(),
      email: u.email,
      name: u.name,
      role: u.role,
      sparkBalance: u.sparkBalance,
      eidNumber: u.eidNumber,
      department: u.department,
      bio: u.bio || '',
      socialLinks: u.socialLinks || [],
      signatureDataUrl: u.signatureDataUrl || '',
      allowedModules:
        u.allowedModules && u.allowedModules.length > 0
          ? u.allowedModules
          : ALL_MODULES,
      createdAt: u.get('createdAt'),
    }));
  }

  /**
   * Provisions a brand new account and credentials directly into MongoDB.
   * Allows setting custom scope / allowedModules.
   */
  async createUser(data: {
    name: string;
    email: string;
    pass: string;
    role: string;
    department?: string;
    sparkBalance?: number;
    eidNumber?: string;
    allowedModules?: string[];
  }) {
    if (!data.name || !data.email || !data.pass) {
      throw new BadRequestException('Name, email, and password are required');
    }

    if (data.pass.length < 6) {
      throw new BadRequestException('Password must be at least 6 characters long');
    }

    const cleanEmail = data.email.trim().toLowerCase();
    const existing = await this.userModel.findOne({ email: cleanEmail });
    if (existing) {
      throw new ConflictException(`User with email "${cleanEmail}" already exists`);
    }

    const hash = await bcrypt.hash(data.pass, 10);
    const totalUsers = await this.userModel.countDocuments();
    const dept = data.department || 'Engineering & Design';
    const eid = data.eidNumber?.trim()
      ? data.eidNumber.trim().replace(/[^a-zA-Z0-9]/g, '').toUpperCase()
      : this.formatMncId(String(totalUsers + 1), new Date(), dept);

    const modules =
      data.allowedModules && data.allowedModules.length > 0
        ? data.allowedModules
        : ['dashboard', 'attendance', 'projects'];

    const user = await this.userModel.create({
      email: cleanEmail,
      passwordHash: hash,
      name: data.name.trim(),
      role: data.role || 'MEMBER',
      sparkBalance: data.sparkBalance ?? 0.0,
      eidNumber: eid,
      department: data.department || 'Engineering & Design',
      allowedModules: modules,
    });

    return {
      id: user._id.toString(),
      _id: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
      sparkBalance: user.sparkBalance,
      eidNumber: user.eidNumber,
      department: user.department,
      allowedModules: user.allowedModules,
    };
  }

  /**
   * Updates accessible tabs / scope for a user by ObjectId or email.
   */
  async updateUserScope(idOrEmail: string, allowedModules: string[]) {
    let user = null;
    if (Types.ObjectId.isValid(idOrEmail)) {
      user = await this.userModel.findById(idOrEmail);
    }
    if (!user) {
      user = await this.userModel.findOne({ email: idOrEmail.toLowerCase().trim() });
    }
    if (!user) {
      throw new NotFoundException('Account not found in database');
    }

    user.allowedModules = allowedModules;
    await user.save();

    return {
      success: true,
      user: {
        id: user._id.toString(),
        _id: user._id.toString(),
        email: user.email,
        name: user.name,
        role: user.role,
        allowedModules: user.allowedModules,
      },
    };
  }

  /**
   * Removes an account from MongoDB by ObjectId or email.
   * Protects the Super Admin account.
   */
  async deleteUser(idOrEmail: string) {
    if (!idOrEmail) {
      throw new BadRequestException('User ID or email is required');
    }

    let user = null;
    if (Types.ObjectId.isValid(idOrEmail)) {
      user = await this.userModel.findById(idOrEmail);
    }
    if (!user) {
      user = await this.userModel.findOne({ email: idOrEmail.toLowerCase().trim() });
    }
    if (!user) {
      throw new NotFoundException('Account not found in database');
    }
    if (user.role === 'SUPER_ADMIN' || user.email.toLowerCase() === 'byprayag@gmail.com') {
      throw new BadRequestException('Cannot delete Super Admin account');
    }

    await this.userModel.findByIdAndDelete(user._id);
    return { success: true, message: `Account for ${user.name} (${user.email}) deleted successfully.` };
  }

  /**
   * Updates user personal profile information (name, bio, department) in MongoDB.
   */
  async updateProfile(
    idOrEmail: string,
    data: { name?: string; bio?: string; department?: string; socialLinks?: { label: string; url: string }[]; signatureDataUrl?: string },
  ) {
    if (!idOrEmail) {
      throw new BadRequestException('User ID or email is required');
    }

    let user = null;
    if (Types.ObjectId.isValid(idOrEmail)) {
      user = await this.userModel.findById(idOrEmail);
    }
    if (!user) {
      user = await this.userModel.findOne({ email: idOrEmail.toLowerCase().trim() });
    }
    if (!user) {
      throw new NotFoundException('Account not found in database');
    }

    if (data.name !== undefined) user.name = data.name.trim();
    if (data.bio !== undefined) user.bio = data.bio.trim();
    if (data.department !== undefined) user.department = data.department.trim();
    if (data.socialLinks !== undefined && Array.isArray(data.socialLinks)) {
      user.socialLinks = data.socialLinks
        .filter((l) => l && l.label?.trim() && l.url?.trim())
        .map((l) => ({
          label: l.label.trim(),
          url: l.url.trim(),
        }));
      user.markModified('socialLinks');
    }
    if (data.signatureDataUrl !== undefined) {
      const sig = (data.signatureDataUrl || '').trim();
      if (sig && !sig.startsWith('data:image/')) {
        throw new BadRequestException('Signature must be a valid image data URL');
      }
      if (sig.length > 500_000) {
        throw new BadRequestException('Signature image is too large (max ~350KB)');
      }
      user.signatureDataUrl = sig;
    }

    await user.save();

    return {
      id: user._id.toString(),
      _id: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
      sparkBalance: user.sparkBalance,
      eidNumber: user.eidNumber,
      department: user.department,
      bio: user.bio || '',
      allowedModules: user.allowedModules,
      socialLinks: user.socialLinks || [],
      signatureDataUrl: user.signatureDataUrl || '',
    };
  }

  async createSignatureRequest(data: {
    requesterId: string;
    requesterName: string;
    targetUserId: string;
    contextType: 'DOC' | 'FUND';
    contextId: string;
    contextTitle: string;
  }) {
    if (!data.targetUserId || !data.contextId) {
      throw new BadRequestException('Target member and context ID are required');
    }
    const targetUser = await this.userModel.findById(data.targetUserId);
    if (!targetUser) {
      throw new NotFoundException('Target member not found');
    }
    if (!targetUser.signatureDataUrl) {
      throw new BadRequestException(`${targetUser.name} has not uploaded a digital signature yet.`);
    }

    const rawToken = crypto.randomBytes(24).toString('hex');
    const tokenHash = this.hashResetToken(rawToken);
    const expiresAt = new Date(Date.now() + 48 * 60 * 60 * 1000);

    // Replace any existing pending request for the same context + target user
    await this.sigRequestModel.deleteMany({
      targetUserId: targetUser._id.toString(),
      contextId: data.contextId,
      status: 'PENDING',
    });

    const reqDoc = await this.sigRequestModel.create({
      requesterId: data.requesterId,
      requesterName: data.requesterName || 'Agency Member',
      targetUserId: targetUser._id.toString(),
      targetEmail: targetUser.email,
      targetName: targetUser.name,
      contextType: data.contextType || 'DOC',
      contextId: data.contextId,
      contextTitle: data.contextTitle || 'Agency Document',
      tokenHash,
      status: 'PENDING',
      expiresAt,
    });

    const mailRes = await this.emailService.sendSignatureConsentEmail(
      targetUser.email,
      targetUser.name,
      data.requesterName || 'Agency Member',
      data.contextTitle || 'Agency Document',
      data.contextType || 'DOC',
      rawToken,
    );

    return {
      ok: true,
      emailSent: mailRes.success,
      request: {
        id: reqDoc._id.toString(),
        targetUserId: reqDoc.targetUserId,
        targetName: reqDoc.targetName,
        contextId: reqDoc.contextId,
        status: reqDoc.status,
      },
    };
  }

  async getSignatureRequestsForContext(contextId: string) {
    if (!contextId) return [];
    const list = await this.sigRequestModel
      .find({ contextId })
      .sort({ createdAt: -1 })
      .exec();
    return list.map((r) => ({
      id: r._id.toString(),
      requesterId: r.requesterId,
      requesterName: r.requesterName,
      targetUserId: r.targetUserId,
      targetName: r.targetName,
      contextType: r.contextType,
      contextId: r.contextId,
      contextTitle: r.contextTitle,
      status: r.status,
      respondedAt: r.respondedAt,
    }));
  }

  async getSignatureConsentDetails(rawToken: string) {
    const clean = (rawToken || '').trim();
    if (!clean) {
      return { valid: false, message: 'Missing signature consent token.' };
    }
    const tokenHash = this.hashResetToken(clean);
    const reqDoc = await this.sigRequestModel.findOne({ tokenHash });
    if (!reqDoc) {
      return { valid: false, message: 'This signature approval link is invalid.' };
    }
    if (reqDoc.status !== 'PENDING') {
      return {
        valid: false,
        alreadyResponded: true,
        status: reqDoc.status,
        message: `You have already ${reqDoc.status.toLowerCase()} this signature request.`,
      };
    }
    if (reqDoc.expiresAt.getTime() < Date.now()) {
      return { valid: false, message: 'This signature approval link has expired.' };
    }
    return {
      valid: true,
      requesterName: reqDoc.requesterName,
      targetName: reqDoc.targetName,
      contextType: reqDoc.contextType,
      contextTitle: reqDoc.contextTitle,
      status: reqDoc.status,
    };
  }

  async respondSignatureConsent(rawToken: string, decision: 'APPROVED' | 'DECLINED') {
    const clean = (rawToken || '').trim();
    if (!clean || !['APPROVED', 'DECLINED'].includes(decision)) {
      throw new BadRequestException('Invalid token or decision');
    }
    const tokenHash = this.hashResetToken(clean);
    const updated = await this.sigRequestModel.findOneAndUpdate(
      {
        tokenHash,
        status: 'PENDING',
        expiresAt: { $gt: new Date() },
      },
      {
        $set: {
          status: decision,
          respondedAt: new Date(),
        },
      },
      { new: true },
    );
    if (!updated) {
      throw new BadRequestException('This signature link is expired or has already been used.');
    }
    return {
      ok: true,
      status: updated.status,
      message:
        decision === 'APPROVED'
          ? `Approved! Your signature can now be attached to "${updated.contextTitle}".`
          : `Declined. Your signature will not be attached to "${updated.contextTitle}".`,
    };
  }
}
