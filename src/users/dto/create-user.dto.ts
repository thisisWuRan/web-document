import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateUserDto {
  @ApiProperty({
    description: '用户邮箱',
    example: 'user@example.com',
  })
  @IsEmail({}, { message: '请输入有效的邮箱地址' })
  @IsNotEmpty({ message: '邮箱不能为空' })
  email: string;

  @ApiProperty({
    description: '用户姓名',
    example: '张三',
  })
  @IsString({ message: '姓名必须是字符串' })
  @IsNotEmpty({ message: '姓名不能为空' })
  @MaxLength(50, { message: '姓名长度不能超过50个字符' })
  name: string;

  @ApiProperty({
    description: '用户电话',
    example: '13800138000',
    required: false,
  })
  @IsOptional()
  @IsString({ message: '电话必须是字符串' })
  @MaxLength(20, { message: '电话长度不能超过20个字符' })
  phone?: string;
}
