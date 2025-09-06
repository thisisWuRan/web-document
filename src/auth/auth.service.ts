import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { Role } from '../entities/role.entity';
import { Permission } from '../entities/permission.entity';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Role)
    private roleRepository: Repository<Role>,
    @InjectRepository(Permission)
    private permissionRepository: Repository<Permission>,
    private jwtService: JwtService,
  ) {}

  async validateUser(email: string, password: string): Promise<any> {
    const user = await this.userRepository.findOne({
      where: { email },
      relations: ['roles', 'roles.permissions'],
    });

    if (user && await bcrypt.compare(password, user.password)) {
      const { password, ...result } = user;
      return result;
    }
    return null;
  }

  async login(loginDto: LoginDto) {
    const user = await this.validateUser(loginDto.email, loginDto.password);
    if (!user) {
      throw new UnauthorizedException('邮箱或密码错误');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('账户已被禁用');
    }

    const payload = { 
      email: user.email, 
      sub: user.id,
      roles: user.roles?.map(role => role.name) || [],
      permissions: this.extractPermissions(user.roles || [])
    };

    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        roles: user.roles?.map(role => ({
          id: role.id,
          name: role.name,
          permissions: role.permissions?.map(permission => ({
            id: permission.id,
            name: permission.name,
            resource: permission.resource,
            action: permission.action
          }))
        }))
      }
    };
  }

  async register(registerDto: RegisterDto) {
    const existingUser = await this.userRepository.findOne({
      where: { email: registerDto.email }
    });

    if (existingUser) {
      throw new BadRequestException('邮箱已被注册');
    }

    const user = this.userRepository.create(registerDto);
    const savedUser = await this.userRepository.save(user);

    // 分配默认角色（普通用户）
    const defaultRole = await this.roleRepository.findOne({
      where: { name: 'user' }
    });

    if (defaultRole) {
      savedUser.roles = [defaultRole];
      await this.userRepository.save(savedUser);
    }

    const { password, ...result } = savedUser;
    return result;
  }

  async getUserPermissions(userId: number): Promise<string[]> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['roles', 'roles.permissions']
    });

    if (!user || !user.roles) {
      return [];
    }

    return this.extractPermissions(user.roles);
  }

  private extractPermissions(roles: Role[]): string[] {
    const permissions = new Set<string>();
    
    roles.forEach(role => {
      role.permissions?.forEach(permission => {
        if (permission.isActive) {
          permissions.add(`${permission.resource}:${permission.action}`);
        }
      });
    });

    return Array.from(permissions);
  }

  async createRole(name: string, description?: string, permissionIds?: number[]) {
    const role = this.roleRepository.create({ name, description });
    const savedRole = await this.roleRepository.save(role);

    if (permissionIds && permissionIds.length > 0) {
      const permissions = await this.permissionRepository.findByIds(permissionIds);
      savedRole.permissions = permissions;
      await this.roleRepository.save(savedRole);
    }

    return savedRole;
  }

  async createPermission(name: string, resource: string, action: string, description?: string) {
    const permission = this.permissionRepository.create({
      name,
      resource,
      action,
      description
    });

    return await this.permissionRepository.save(permission);
  }
}
