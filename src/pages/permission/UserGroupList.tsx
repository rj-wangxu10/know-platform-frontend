import React, { useState } from 'react';
import { Card, Table, Button, Space, Tag, Input, Typography, Row, Col, Drawer, Form, Select, Tabs, Descriptions, message } from 'antd';
import { PlusOutlined, SearchOutlined, EditOutlined, DeleteOutlined, TeamOutlined } from '@ant-design/icons';
import { userGroups } from '../../mock';

const { Title, Text } = Typography;

const UserGroupList: React.FC = () => {
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<any>(null);

  const columns = [
    {
      title: '用户组名称',
      dataIndex: 'name',
      key: 'name',
      render: (t: string) => <Space><TeamOutlined style={{ color: '#1890FF' }} /><Text strong>{t}</Text></Space>,
    },
    { title: '描述', dataIndex: 'description', key: 'description', ellipsis: true },
    { title: '成员数', dataIndex: 'memberCount', key: 'memberCount' },
    { title: '关联角色', dataIndex: 'roles', key: 'roles', render: (rs: string[]) => rs.map(r => <Tag key={r} color="blue">{r}</Tag>) },
    {
      title: '操作',
      key: 'action',
      render: (_: unknown, r: any) => (
        <Space>
          <Button type="link" size="small" onClick={() => { setSelectedGroup(r); setDrawerVisible(true); }}>详情</Button>
          <Button type="link" size="small" icon={<EditOutlined />}>编辑</Button>
          <Button type="link" size="small" danger icon={<DeleteOutlined />}>删除</Button>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
        <Col><Title level={4}>用户组管理</Title></Col>
        <Col><Button type="primary" icon={<PlusOutlined />} onClick={() => { setSelectedGroup(null); setDrawerVisible(true); }}>新建用户组</Button></Col>
      </Row>

      <Card>
        <Row gutter={16} style={{ marginBottom: 16 }}>
          <Col span={8}><Input placeholder="搜索用户组名称" prefix={<SearchOutlined />} allowClear /></Col>
        </Row>
        <Table columns={columns} dataSource={userGroups} rowKey="id" pagination={{ pageSize: 10, showTotal: (t) => `共 ${t} 条` }} />
      </Card>

      <Drawer
        title={selectedGroup ? `用户组详情: ${selectedGroup.name}` : '新建用户组'}
        open={drawerVisible}
        onClose={() => setDrawerVisible(false)}
        width={640}
        extra={selectedGroup && <Button type="primary" onClick={() => { setDrawerVisible(false); message.success('保存成功'); }}>保存</Button>}
      >
        {selectedGroup ? (
          <Tabs items={[
            {
              key: 'members',
              label: '成员',
              children: (
                <div>
                  <Space style={{ marginBottom: 16 }}>
                    <Input.Search placeholder="搜索成员" style={{ width: 200 }} />
                    <Button type="primary" icon={<PlusOutlined />}>添加成员</Button>
                  </Space>
                  <Table
                    size="small"
                    dataSource={selectedGroup.members}
                    rowKey="id"
                    pagination={false}
                    columns={[
                      { title: '姓名', dataIndex: 'name', key: 'name' },
                      { title: '类型', dataIndex: 'type', key: 'type', render: (t: string) => <Tag color={t === 'user' ? 'blue' : 'purple'}>{t === 'user' ? '👤 用户' : t === 'agent' ? '🤖 Agent' : t === 'mcp' ? '🔌 MCP' : '⚡ Skill'}</Tag> },
                      { title: '加入时间', dataIndex: 'joinedAt', key: 'joinedAt' },
                      { title: '备注', dataIndex: 'remark', key: 'remark' },
                      { title: '操作', key: 'action', render: () => <Button type="link" size="small" danger>移除</Button> },
                    ]}
                  />
                </div>
              ),
            },
            {
              key: 'roles',
              label: '角色',
              children: (
                <Table
                  size="small"
                  pagination={false}
                  dataSource={[
                    { key: '1', role: '知识编辑者', source: '直接分配' },
                    { key: '2', role: '知识查看者', source: '继承自组织' },
                  ]}
                  columns={[
                    { title: '角色', dataIndex: 'role', key: 'role', render: (r: string) => <Tag color="blue">{r}</Tag> },
                    { title: '来源', dataIndex: 'source', key: 'source' },
                    { title: '操作', key: 'action', render: () => <Button type="link" size="small" danger>移除</Button> },
                  ]}
                />
              ),
            },
            {
              key: 'kbs',
              label: '知识库',
              children: (
                <Table
                  size="small"
                  pagination={false}
                  dataSource={[
                    { key: '1', name: '研发过程文档库', permission: '编辑' },
                    { key: '2', name: '技术规范库', permission: '查看' },
                  ]}
                  columns={[
                    { title: '知识库', dataIndex: 'name', key: 'name' },
                    { title: '权限', dataIndex: 'permission', key: 'permission', render: (p: string) => <Tag color="blue">{p}</Tag> },
                    { title: '操作', key: 'action', render: () => <Button type="link" size="small" danger>取消授权</Button> },
                  ]}
                />
              ),
            },
            {
              key: 'logs',
              label: '操作日志',
              children: (
                <Table
                  size="small"
                  pagination={false}
                  dataSource={[
                    { key: '1', action: '添加成员', operator: '张三', target: '李四', time: '2024-03-15 10:30' },
                    { key: '2', action: '修改权限', operator: '张三', target: '知识编辑者', time: '2024-03-14 14:20' },
                  ]}
                  columns={[
                    { title: '操作', dataIndex: 'action', key: 'action' },
                    { title: '操作人', dataIndex: 'operator', key: 'operator' },
                    { title: '目标', dataIndex: 'target', key: 'target' },
                    { title: '时间', dataIndex: 'time', key: 'time' },
                  ]}
                />
              ),
            },
          ]} />
        ) : (
          <Form layout="vertical">
            <Form.Item label="用户组名称" name="name" rules={[{ required: true }]}><Input placeholder="请输入用户组名称" /></Form.Item>
            <Form.Item label="描述" name="description"><Input.TextArea rows={3} placeholder="用户组描述..." /></Form.Item>
            <Form.Item label="所属组织" name="organization"><Select placeholder="选择组织"><Select.Option value="rd">研发中心</Select.Option></Select></Form.Item>
          </Form>
        )}
      </Drawer>
    </div>
  );
};

export default UserGroupList;
