import React, { useState } from 'react';
import { Card, Table, Button, Space, Tag, Input, Select, Row, Col, Typography, Drawer, Form, TreeSelect, Radio, message } from 'antd';
import { PlusOutlined, SearchOutlined, EditOutlined, DeleteOutlined, UserOutlined, KeyOutlined } from '@ant-design/icons';
import { users, organizations } from '../../mock';
import type { User } from '../../types';

const { Title } = Typography;

const UserList: React.FC = () => {
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [editUser, setEditUser] = useState<User | null>(null);

  const columns = [
    {
      title: '用户',
      key: 'user',
      render: (_: unknown, r: User) => (
        <Space>
          <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#1890FF', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>
            {r.realName.charAt(0)}
          </div>
          <div>
            <div>{r.realName}</div>
            <div style={{ fontSize: 12, color: '#999' }}>{r.email}</div>
          </div>
        </Space>
      ),
    },
    { title: '工号', dataIndex: 'employeeId', key: 'employeeId' },
    { title: '部门', dataIndex: 'orgName', key: 'orgName' },
    { title: '角色', dataIndex: 'roles', key: 'roles', render: (roles: string[]) => roles.map(r => <Tag key={r} color="blue">{r}</Tag>) },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (s: string) => <Tag color={s === 'active' ? 'green' : 'red'}>{s === 'active' ? '●正常' : '●禁用'}</Tag>,
    },
    { title: '最后登录', dataIndex: 'lastLoginAt', key: 'lastLoginAt' },
    {
      title: '操作',
      key: 'action',
      render: (_: unknown, r: User) => (
        <Space>
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => { setEditUser(r); setDrawerVisible(true); }}>编辑</Button>
          <Button type="link" size="small" icon={<KeyOutlined />}>重置密码</Button>
          <Button type="link" size="small" danger icon={<DeleteOutlined />}>禁用</Button>
        </Space>
      ),
    },
  ];

  const orgTreeData = organizations.map(org => ({
    title: org.name,
    value: org.id,
    children: org.children?.map(sub => ({
      title: sub.name,
      value: sub.id,
      children: sub.children?.map(grand => ({ title: grand.name, value: grand.id })),
    })),
  }));

  return (
    <div>
      <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
        <Col><Title level={4}>用户管理</Title></Col>
        <Col><Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditUser(null); setDrawerVisible(true); }}>新建用户</Button></Col>
      </Row>

      <Card>
        <Row gutter={16} style={{ marginBottom: 16 }}>
          <Col span={6}><Input placeholder="搜索用户名/工号" prefix={<SearchOutlined />} allowClear /></Col>
          <Col span={6}>
            <Select placeholder="选择部门" style={{ width: '100%' }} allowClear>
              <Select.Option value="rd">研发中心</Select.Option>
              <Select.Option value="prod">生产中心</Select.Option>
              <Select.Option value="legal">法务部</Select.Option>
            </Select>
          </Col>
          <Col span={6}>
            <Select placeholder="选择角色" style={{ width: '100%' }} allowClear>
              <Select.Option value="admin">系统管理员</Select.Option>
              <Select.Option value="kb-admin">知识库管理员</Select.Option>
              <Select.Option value="editor">知识编辑者</Select.Option>
            </Select>
          </Col>
          <Col span={6}>
            <Select placeholder="状态" style={{ width: '100%' }} allowClear>
              <Select.Option value="active">正常</Select.Option>
              <Select.Option value="disabled">禁用</Select.Option>
            </Select>
          </Col>
        </Row>
        <Table columns={columns} dataSource={users} rowKey="id" pagination={{ pageSize: 10, showTotal: (t) => `共 ${t} 条` }} />
      </Card>

      <Drawer
        title={editUser ? '编辑用户' : '新建用户'}
        open={drawerVisible}
        onClose={() => setDrawerVisible(false)}
        width={480}
        extra={<Button type="primary" onClick={() => { setDrawerVisible(false); message.success(editUser ? '用户更新成功' : '用户创建成功'); }}>保存</Button>}
      >
        <Form layout="vertical" initialValues={editUser || {}}>
          <Form.Item label="用户名 *" name="realName" rules={[{ required: true }]}><Input placeholder="请输入用户名" /></Form.Item>
          <Form.Item label="工号" name="employeeId"><Input placeholder="请输入工号" /></Form.Item>
          <Form.Item label="邮箱" name="email"><Input placeholder="user@company.com" /></Form.Item>
          <Form.Item label="手机号" name="phone"><Input placeholder="13800138000" /></Form.Item>
          <Form.Item label="所属组织" name="orgName"><TreeSelect treeData={orgTreeData} placeholder="选择组织" treeDefaultExpandAll /></Form.Item>
          <Form.Item label="角色" name="roles">
            <Select mode="multiple" placeholder="选择角色">
              <Select.Option value="admin">系统管理员</Select.Option>
              <Select.Option value="kb-admin">知识库管理员</Select.Option>
              <Select.Option value="editor">知识编辑者</Select.Option>
              <Select.Option value="viewer">知识查看者</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item label="状态" name="status">
            <Radio.Group defaultValue="active">
              <Radio value="active">正常</Radio>
              <Radio value="disabled">禁用</Radio>
            </Radio.Group>
          </Form.Item>
        </Form>
      </Drawer>
    </div>
  );
};

export default UserList;
