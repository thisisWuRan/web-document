import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './filters/http-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 全局验证管道
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // 自动过滤掉DTO中未定义的属性
      forbidNonWhitelisted: true, // 当存在未定义的属性时抛出错误
      transform: true, // 自动转换类型
    }),
  );

  // 全局异常过滤器
  app.useGlobalFilters(new HttpExceptionFilter());

  // Swagger配置
  const config = new DocumentBuilder()
    .setTitle('NestJS + TypeORM API')
    .setDescription('基于NestJS和TypeORM的API文档')
    .setVersion('1.0')
    .addTag('用户管理')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  const port = process.env.PORT ?? 3000;
  await app.listen(port);

  console.log(`🚀 应用已启动: http://localhost:${port}`);
  console.log(`📚 API文档: http://localhost:${port}/api`);
}
bootstrap().catch((error) => {
  console.error('应用启动失败:', error);
  process.exit(1);
});
