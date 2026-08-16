import React from 'react';
import { Card, Table, Button, Space, Tag, Input, Select, Row, Col, Typography, Alert, message } from 'antd';
import { SearchOutlined, CheckOutlined, CloseOutlined, InboxOutlined } from '@ant-design/icons';
import { shares } from '../../mock';

const { Title, Text } = Typography;

const SharedToMe: React.FC = () => {
  // Mock received shares
  const receivedShares = [
    { id: 's006', kbName: '产品需求文档库', sharer: '王五', permission: 'view', sharedAt: '2024-03-10', expireDate: '2024-06-10', status: 'active', accessCount: 23 },
    { id: 's007', kbName: '测试用例库', sharer: '赵六', permission: 'edit', sharedAt: '2024-03-08', expireDate: null, status: 'active', accessCount: 45 },
    { id: 's008', kbName: '运维手册', sharer: '孙七', permission: 'view', sharedAt: '2024-02-20', expireDate: '2024-03-20', status: 'expired', accessCount: 12 },
    { id: 's009', kbName: '安全规范库', sharer: '周八', permission: 'view', sharedAt: '2024-03-16', expireDate: '2024-05-16', status: 'pending', accessCount: 0 },
  ];

  const columns = [
    {
      title: '知识库名称',
      dataIndex: 'kbName',
      key: 'kbName',
      render: (t: string) => <Space><InboxOutlined style={{ color: '#1890FF' }} /><Text strong>{t}</Text></Space>,
    },
    { title: '分享者', dataIndex: 'sharer', key: 'sharer' },
    {
      title: '权限',
      dataIndex: 'permission',
      key: 'permission',
      render: (p: string) => {
        const map: Record<string, string> = { view: '查看', edit: '编辑', admin: '管理' };
        return <Tag color="blue">{map[p] || p}</Tag>;
      },
    },
    {
      title: '有效期',
      dataIndex: 'expireDate',
      key: 'expireDate',
      render: (d: string) => d ? <Text>{d}</Text> : <Tag>永久</Tag>,
    },
    { title: '分享时间', dataIndex: 'sharedAt', key: 'sharedAt' },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (s: string) => {
        const map: Record<string, { color: string; text: string }> = {
          active: { color: 'green', text: '●生效中' },
          expired: { color: 'default', text: '●已过期' },
          pending: { color: 'orange', text: '●待接收' },
        };
        const item = map[s] || map.active;
        return <Tag color={item.color}>{item.text}</Tag>;
      },
    },
    { title: '访问次数', dataIndex: 'accessCount', key: 'accessCount' },
    {
      title: '操作',
      key: 'action',
      render: (_: unknown, r: any) => (
        <Space>
          {r.status === 'active' && <Button type="link" size="small">进入知识库</Button>}
          {r.status === 'pending' && (
            <>
              <Button type="link" size="small" icon={<CheckOutlined />} style={{ color: '#52c41a' }} onClick={() => message.success('已接收分享')}>接收</Button>
              <Button type="link" size="small" danger icon={<CloseOutlined />} onClick={() => message.info('已拒绝分享')}>拒绝</Button>
            </>
          )}
          {r.status === 'expired' && <Button type="link" size="small">申请续期</Button>}
        </Space>
      ),
    },
  ];

  const pendingCount = receivedShares.filter(s => s.status === 'pending').length;

  return (
    <div>
      <Title level={4} style={{ marginBottom: 16 }}>分享给我的</Title>

      {pendingCount > 0 && (
        <Alert
          message={`您有 ${pendingCount} 个待接收的知识分享`}
          description="请及时处理待接收的分享，部分分享可能有时效限制。"
          type="warning"
          showIcon
          style={{ marginBottom: 16 }}
        />
      )}

      <Card>
        <Row gutter={16} style={{ marginBottom: 16 }}>
          <Col span={6}><Input placeholder="搜索知识库名称" prefix={<SearchOutlined />} allowClear /></Col>
          <Col span={6}>
            <Select placeholder="状态" style={{ width: '100%' }} allowClear>
              <Select.Option value="active">生效中</Select.Option>
              <Select.Option value="expired">已过期</Select.Option>
              <Select.Option value="pending">待接收</Select.Option>
            </Select>
          </Col>
          <Col span={6}>
            <Select placeholder="分享者" style={{ width: '100%' }} allowClear>
              <Select.Option value="u003">王五</Select.Option>
              <Select.Option value="u004">赵六</Select.Option>
            </Select>
          </Col>
        </Row>
        <Table columns={columns} dataSource={receivedShares} rowKey="id" pagination={{ pageSize: 10, showTotal: (t) => `共 ${t} 条` }} />
      </Card>
    </div>
  );
};

export default SharedToMe;
