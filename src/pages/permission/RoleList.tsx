import React, { useState } from 'react';
import { Card, Table, Button, Space, Tag, Typography, Row, Col, Drawer, Form, Input, Checkbox, message } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, SafetyOutlined } from '@ant-design/icons';
import { roles } from '../../mock';

const { Title, Text } = Typography;

const RoleList: React.FC = () => {
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [editRole, setEditRole] = useState<any>(null);

  // Permission matrix data
  const permissionModules = [
    { key: 'personal', name: '个人空间', permissions: ['view', 'search', 'favorite', 'download'] },
    { key: 'knowledge', name: '知识库', permissions: ['view', 'create', 'edit', 'delete', 'upload', 'chunk', 'retrieve', 'config'] },
    { key: 'sharing', name: '知识分享', permissions: ['share', 'receive', 'cancel', 'handover'] },
    { key: 'permission', name: '权限管理', permissions: ['view', 'assign', 'manage'] },
    { key: 'model', name: '模型管理', permissions: ['view', 'config', 'test'] },
    { key: 'system', name: '系统设置', permissions: ['view', 'config'] },
  ];

  const permLabels: Record<string, string> = {
    view: '查看', search: '搜索', favorite: '收藏', download: '下载',
    create: '创建', edit: '编辑', delete: '删除', upload: '上传',
    chunk: '切块', retrieve: '检索', config: '配置',
    share: '分享', receive: '接收', cancel: '取消', handover: '交接',
    assign: '分配', manage: '管理', test: '测试',
  };

  const columns = [
    {
      title: '角色名称',
      dataIndex: 'name',
      key: 'name',
      render: (t: string) => <Space><SafetyOutlined style={{ color: '#1890FF' }} /><Text strong>{t}</Text></Space>,
    },
    { title: '描述', dataIndex: 'description', key: 'description', ellipsis: true },
    { title: '用户数', dataIndex: 'userCount', key: 'userCount' },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      render: (t: string) => <Tag color={t === 'system' ? 'default' : 'green'}>{t === 'system' ? '系统内置' : '自定义'}</Tag>,
    },
    { title: '权限数', dataIndex: 'permissionCount', key: 'permissionCount' },
    {
      title: '操作',
      key: 'action',
      render: (_: unknown, r: any) => (
        <Space>
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => { setEditRole(r); setDrawerVisible(true); }}>编辑权限</Button>
          {r.type === 'custom' && <Button type="link" size="small" danger icon={<DeleteOutlined />}>删除</Button>}
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
        <Col><Title level={4}>角色管理</Title></Col>
        <Col><Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditRole(null); setDrawerVisible(true); }}>新建角色</Button></Col>
      </Row>

      <Card>
        <Table columns={columns} dataSource={roles} rowKey="id" pagination={false} />
      </Card>

      <Drawer
        title={editRole ? `编辑角色: ${editRole.name}` : '新建角色'}
        open={drawerVisible}
        onClose={() => setDrawerVisible(false)}
        width={720}
        extra={<Button type="primary" onClick={() => { setDrawerVisible(false); message.success('保存成功'); }}>保存</Button>}
      >
        <Form layout="vertical">
          <Form.Item label="角色名称" name="name" rules={[{ required: true }]} initialValue={editRole?.name}><Input placeholder="请输入角色名称" /></Form.Item>
          <Form.Item label="描述" name="description" initialValue={editRole?.description}><Input.TextArea rows={2} placeholder="角色描述..." /></Form.Item>
        </Form>

        <Title level={5}>权限矩阵</Title>
        <Text type="secondary" style={{ marginBottom: 16, display: 'block' }}>勾选角色拥有的权限</Text>

        <Table
          size="small"
          pagination={false}
          dataSource={permissionModules}
          rowKey="key"
          columns={[
            { title: '模块', dataIndex: 'name', key: 'name', width: 120, render: (t: string) => <Text strong>{t}</Text> },
            {
              title: '权限',
              dataIndex: 'permissions',
              key: 'permissions',
              render: (perms: string[]) => (
                <Space wrap>
                  {perms.map(p => (
                    <Checkbox key={p} defaultChecked={editRole?.name === '系统管理员' || (editRole?.name === '知识库管理员' && p !== 'manage')}>
                      {permLabels[p] || p}
                    </Checkbox>
                  ))}
                </Space>
              ),
            },
          ]}
        />
      </Drawer>
    </div>
  );
};

export default RoleList;
