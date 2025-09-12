import React from 'react';
import { Card, Row, Col, Statistic, Typography, Space, Button, Avatar } from 'antd';
import { UserOutlined, TeamOutlined, SafetyOutlined, SettingOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { useUserProfile } from '@/hooks/useAuth';
import PermissionWrapper from '@/components/PermissionWrapper';

const { Title, Text } = Typography;

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { data: profile, isLoading } = useUserProfile();

  const stats = [
    {
      title: '总用户数',
      value: 0,
      icon: <TeamOutlined style={{ fontSize: '24px', color: '#1890ff' }} />,
      color: '#1890ff',
    },
    {
      title: '在线用户',
      value: 0,
      icon: <UserOutlined style={{ fontSize: '24px', color: '#52c41a' }} />,
      color: '#52c41a',
    },
    {
      title: '权限数量',
      value: 0,
      icon: <SafetyOutlined style={{ fontSize: '24px', color: '#fa8c16' }} />,
      color: '#fa8c16',
    },
    {
      title: '系统状态',
      value: '正常',
      icon: <SettingOutlined style={{ fontSize: '24px', color: '#722ed1' }} />,
      color: '#722ed1',
    },
  ];

  return (
    <div style={{ padding: '24px' }}>
      {/* 欢迎区域 */}
      <Card style={{ marginBottom: '24px' }}>
        <Row align="middle" justify="space-between">
          <Col>
            <Space size="large">
              <Avatar size={64} icon={<UserOutlined />} />
              <div>
                <Title level={3} style={{ margin: 0 }}>
                  欢迎回来，{user?.name || '用户'}！
                </Title>
                <Text type="secondary">
                  {user?.email} • {user?.roles.join(', ')}
                </Text>
              </div>
            </Space>
          </Col>
          <Col>
            <Space>
              <PermissionWrapper permission="users:read">
                <Button type="primary" onClick={() => navigate('/users')}>
                  用户管理
                </Button>
              </PermissionWrapper>
              <Button onClick={() => navigate('/profile')}>
                个人设置
              </Button>
            </Space>
          </Col>
        </Row>
      </Card>

      {/* 统计卡片 */}
      <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
        {stats.map((stat, index) => (
          <Col xs={24} sm={12} lg={6} key={index}>
            <Card>
              <Statistic
                title={stat.title}
                value={stat.value}
                prefix={stat.icon}
                valueStyle={{ color: stat.color }}
              />
            </Card>
          </Col>
        ))}
      </Row>

      {/* 功能区域 */}
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card title="快速操作" extra={<Button type="link">更多</Button>}>
            <Space direction="vertical" style={{ width: '100%' }}>
              <PermissionWrapper permission="users:create">
                <Button 
                  block 
                  type="dashed" 
                  icon={<UserOutlined />}
                  onClick={() => navigate('/users/create')}
                >
                  创建新用户
                </Button>
              </PermissionWrapper>
              
              <PermissionWrapper permission="users:read">
                <Button 
                  block 
                  type="dashed" 
                  icon={<TeamOutlined />}
                  onClick={() => navigate('/users')}
                >
                  查看所有用户
                </Button>
              </PermissionWrapper>
              
              <Button 
                block 
                type="dashed" 
                icon={<SettingOutlined />}
                onClick={() => navigate('/profile')}
              >
                个人设置
              </Button>
            </Space>
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card title="系统信息">
            <Space direction="vertical" style={{ width: '100%' }}>
              <div>
                <Text strong>当前用户：</Text>
                <Text>{user?.name} ({user?.email})</Text>
              </div>
              <div>
                <Text strong>用户角色：</Text>
                <Text>{user?.roles.join(', ')}</Text>
              </div>
              <div>
                <Text strong>权限数量：</Text>
                <Text>{user?.permissions.length || 0} 个权限</Text>
              </div>
              <div>
                <Text strong>登录状态：</Text>
                <Text type="success">已登录</Text>
              </div>
            </Space>
          </Card>
        </Col>
      </Row>

      {/* 权限信息 */}
      <Card title="我的权限" style={{ marginTop: '24px' }}>
        <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
          <Space wrap>
            {user?.permissions.map((permission, index) => (
              <Button key={index} size="small" type="dashed">
                {permission}
              </Button>
            ))}
          </Space>
        </div>
      </Card>
    </div>
  );
};

export default Dashboard;
