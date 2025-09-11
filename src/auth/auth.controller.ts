import { Controller, Post, Body, UseGuards, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { Public } from './decorators/public.decorator';
import { CurrentUser } from './decorators/current-user.decorator';
import { 
  LoginResponse, 
  UserProfileResponse, 
  PermissionsResponse,
  AuthenticatedUser 
} from '../types/auth.types';

@ApiTags('认证管理')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @Public()
  @ApiOperation({ summary: '用户登录' })
  @ApiResponse({ status: 200, description: '登录成功', type: Object })
  @ApiResponse({ status: 401, description: '邮箱或密码错误' })
  async login(@Body() loginDto: LoginDto): Promise<LoginResponse> {
    return this.authService.login(loginDto);
  }

  @Post('register')
  @Public()
  @ApiOperation({ summary: '用户注册' })
  @ApiResponse({ status: 201, description: '注册成功', type: Object })
  @ApiResponse({ status: 400, description: '邮箱已被注册' })
  async register(@Body() registerDto: RegisterDto): Promise<{ message: string; user: any }> {
    return this.authService.register(registerDto);
  }

  @Get('profile')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '获取当前用户信息' })
  @ApiResponse({ status: 200, description: '获取成功', type: Object })
  @ApiResponse({ status: 401, description: '未认证' })
  async getProfile(@CurrentUser() user: AuthenticatedUser): Promise<UserProfileResponse> {
    return {
      id: user.userId,
      email: user.email,
      name: user.name || '',
      roles: user.roles,
      permissions: user.permissions
    };
  }

  @Get('permissions')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '获取当前用户权限' })
  @ApiResponse({ status: 200, description: '获取成功', type: Object })
  @ApiResponse({ status: 401, description: '未认证' })
  async getPermissions(@CurrentUser() user: AuthenticatedUser): Promise<PermissionsResponse> {
    return {
      permissions: user.permissions
    };
  }
}
