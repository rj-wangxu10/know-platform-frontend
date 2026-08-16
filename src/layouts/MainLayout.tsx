import React, { useState } from 'react';
import { Layout, Menu, Avatar, Dropdown, Input, Badge, Breadcrumb, theme as antdTheme } from 'antd';
import {
  HomeOutlined, BookOutlined, ShareAltOutlined, SafetyCertificateOutlined,
  RobotOutlined, SettingOutlined, BellOutlined, UserOutlined, SearchOutlined,
  LogoutOutlined, MenuFoldOutlined, MenuUnfoldOutlined, GlobalOutlined,
  ApartmentOutlined,
} from '@ant-design/icons';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import { currentUser } from '../mock';

const { Header, Sider, Content, Footer } = Layout;

const menuItems = [
  {
    key: '/knowledge',
    icon: <BookOutlined />,
    label: '知识库',
    children: [
      { key: '/knowledge/create', label: '创建知识库' },
      { key: '/knowledge/templates', label: '切块模板管理' },
      { key: '/knowledge/list', label: '知识库列表' },
      { key: '/knowledge/graph', label: '知识图谱' },
    ],
  },
  {
    key: '/sharing',
    icon: <ShareAltOutlined />,
    label: '知识分享',
    children: [
      { key: '/sharing/my-shares', label: '我分享的' },
      { key: '/sharing/shared-to-me', label: '分享给我的' },
      { key: '/sharing/handover', label: '知识交接' },
    ],
  },
  {
    key: '/permission',
    icon: <SafetyCertificateOutlined />,
    label: '权限管理',
    children: [
      { key: '/permission/users', label: '用户管理' },
      { key: '/permission/organizations', label: '组织架构' },
      { key: '/permission/groups', label: '用户组' },
      { key: '/permission/roles', label: '角色管理' },
      { key: '/permission/ai-users', label: 'AI使用者管理' },
      { key: '/permission/audit', label: '操作审计' },
    ],
  },
  {
    key: '/model',
    icon: <RobotOutlined />,
    label: '模型管理',
    children: [
      { key: '/model/providers', label: '模型供应商' },
      { key: '/model/list', label: '模型列表' },
    ],
  },
  {
    key: '/personal',
    icon: <HomeOutlined />,
    label: '个人空间',
  },
  {
    key: '/settings',
    icon: <SettingOutlined />,
    label: '设置',
  },
];

const userMenuItems = [
  { key: 'profile', icon: <UserOutlined />, label: '个人设置' },
  { key: 'switch-role', icon: <GlobalOutlined />, label: '切换角色' },
  { type: 'divider' as const },
  { key: 'logout', icon: <LogoutOutlined />, label: '退出登录', danger: true },
];

const MainLayout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { token: { colorBgContainer, borderRadiusLG } } = antdTheme.useToken();

  // Get selected menu keys
  const selectedKeys = [location.pathname];
  
  // Get open keys (parent menu)
  const openKeys = menuItems
    .filter(item => item.children?.some(child => location.pathname.startsWith(child.key)))
    .map(item => item.key);

  // Build breadcrumb
  const breadcrumbItems: { title: string; href?: string }[] = [{ title: '首页', href: '/personal' }];
  const currentTopMenu = menuItems.find(item => location.pathname.startsWith(item.key.split('/').slice(0, 2).join('/')));
  if (currentTopMenu) {
    breadcrumbItems.push({ title: currentTopMenu.label as string });
    if (currentTopMenu.children) {
      const child = currentTopMenu.children.find(c => location.pathname.startsWith(c.key));
      if (child) breadcrumbItems.push({ title: child.label });
    }
  }

  const handleMenuClick = ({ key }: { key: string }) => {
    navigate(key);
  };

  const handleUserMenu = ({ key }: { key: string }) => {
    if (key === 'logout') {
      navigate('/login');
    }
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider 
        trigger={null} 
        collapsible 
        collapsed={collapsed} 
        width={200}
        style={{ overflow: 'auto', height: '100vh', position: 'fixed', left: 0, top: 0, bottom: 0 }}
      >
        <div style={{ height: 56, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: collapsed ? 14 : 18, fontWeight: 'bold', whiteSpace: 'nowrap', overflow: 'hidden' }}>
          {collapsed ? '📚' : '📚 知识管理平台'}
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={selectedKeys}
          defaultOpenKeys={openKeys}
          items={menuItems}
          onClick={handleMenuClick}
          style={{ borderRight: 0 }}
        />
      </Sider>
      <Layout style={{ marginLeft: collapsed ? 80 : 200, transition: 'margin-left 0.2s' }}>
        <Header style={{ 
          padding: '0 24px', 
          background: colorBgContainer, 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between',
          position: 'sticky',
          top: 0,
          zIndex: 1,
          height: 56,
          boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            {collapsed ? (
              <MenuUnfoldOutlined onClick={() => setCollapsed(false)} style={{ fontSize: 18, cursor: 'pointer' }} />
            ) : (
              <MenuFoldOutlined onClick={() => setCollapsed(true)} style={{ fontSize: 18, cursor: 'pointer' }} />
            )}
            <Breadcrumb items={breadcrumbItems} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <Input
              prefix={<SearchOutlined />}
              placeholder="搜索知识..."
              style={{ width: 240 }}
              onPressEnter={(e) => {
                navigate('/personal/search?q=' + encodeURIComponent(e.currentTarget.value));
              }}
            />
            <Badge count={5} size="small">
              <BellOutlined style={{ fontSize: 18, cursor: 'pointer' }} />
            </Badge>
            <Dropdown menu={{ items: userMenuItems, onClick: handleUserMenu }} placement="bottomRight">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                <Avatar size="small" icon={<UserOutlined />} />
                <span>{currentUser.realName}</span>
              </div>
            </Dropdown>
          </div>
        </Header>
        <Content style={{ margin: 16, padding: 24, background: colorBgContainer, borderRadius: borderRadiusLG, minHeight: 280 }}>
          <Outlet />
        </Content>
        <Footer style={{ textAlign: 'center', padding: '8px 50px' }}>
          © 2026 企业知识管理平台 v1.0
        </Footer>
      </Layout>
    </Layout>
  );
};

export default MainLayout;
