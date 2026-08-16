import React, { useState } from 'react';
import { Card, Table, Button, Space, Tag, Input, Select, Row, Col, Typography, Modal, message, Dropdown, Menu } from 'antd';
import { PlusOutlined, SearchOutlined, MoreOutlined, ShareAltOutlined, StopOutlined, ExclamationCircleOutlined } from '@ant-design/icons';
import { shares } from '../../mock';

const { Title, Text } = Typography;

const MyShares: React.FC = () => {
  const [cancelModal, setCancelModal] = useState(false);
  const [selectedShare, setSelectedShare] = useState<any>(null);

  const columns = [
    {
      title: '内容名称',
      dataIndex: 'contentName',
      key: 'contentName',
      render: (t: string) => <Space><ShareAltOutlined style={{ color: '#1890FF' }} /><Text strong>{t}</Text></Space>,
    },
    {
      title: '分享方式',
      dataIndex: 'shareMethod',
      key: 'shareMethod',
      render: (m: string) => {
        const map: Record<string, string> = { link: '链接分享', specified: '指定接收', public: '知识广场' };
        return <Tag>{map[m] || m}</Tag>;
      },
    },
    { title: '接收方', dataIndex: 'receiver', key: 'receiver' },
    {
      title: '权限',
      dataIndex: 'permissions',
      key: 'permissions',
      render: (ps: string[]) => (ps || []).map(p => <Tag key={p} color="blue">{p}</Tag>),
    },
    {
      title: '有效期',
      dataIndex: 'expireAt',
      key: 'expireAt',
      render: (d: string) => d ? <Text>{d}</Text> : <Tag>永久</Tag>,
    },
    { title: '分享时间', dataIndex: 'createdAt', key: 'createdAt' },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (s: string) => {
        const map: Record<string, { color: string; text: string }> = {
          active: { color: 'green', text: '●生效中' },
          expired: { color: 'default', text: '●已过期' },
          cancelled: { color: 'red', text: '●已取消' },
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
          <Button type="link" size="small">查看日志</Button>
          {r.status === 'active' && (
            <Button type="link" size="small" danger onClick={() => { setSelectedShare(r); setCancelModal(true); }}>取消分享</Button>
          )}
          <Dropdown overlay={
            <Menu items={[
              { key: 'extend', label: '延长有效期' },
              { key: 'modify', label: '修改权限' },
              { key: 'notify', label: '发送通知' },
            ]} />
          }>
            <Button type="link" size="small" icon={<MoreOutlined />}>更多</Button>
          </Dropdown>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
        <Col><Title level={4}>我的分享</Title></Col>
        <Col><Button type="primary" icon={<PlusOutlined />}>新建分享</Button></Col>
      </Row>

      <Card>
        <Row gutter={16} style={{ marginBottom: 16 }}>
          <Col span={6}><Input placeholder="搜索知识库名称" prefix={<SearchOutlined />} allowClear /></Col>
          <Col span={6}>
            <Select placeholder="状态" style={{ width: '100%' }} allowClear>
              <Select.Option value="active">生效中</Select.Option>
              <Select.Option value="expired">已过期</Select.Option>
              <Select.Option value="cancelled">已取消</Select.Option>
              <Select.Option value="pending">待接收</Select.Option>
            </Select>
          </Col>
          <Col span={6}>
            <Select placeholder="权限" style={{ width: '100%' }} allowClear>
              <Select.Option value="view">查看</Select.Option>
              <Select.Option value="edit">编辑</Select.Option>
              <Select.Option value="admin">管理</Select.Option>
            </Select>
          </Col>
        </Row>
        <Table columns={columns} dataSource={shares} rowKey="id" pagination={{ pageSize: 10, showTotal: (t) => `共 ${t} 条` }} />
      </Card>

      <Modal
        title={<Space><ExclamationCircleOutlined style={{ color: '#ff4d4f' }} />取消分享确认</Space>}
        open={cancelModal}
        onCancel={() => setCancelModal(false)}
        onOk={() => { setCancelModal(false); message.success('分享已取消'); }}
        okText="确认取消"
        okButtonProps={{ danger: true }}
      >
        {selectedShare && (
          <div>
            <p>确定要取消以下分享吗？</p>
            <div style={{ padding: 12, background: '#FAFAFA', borderRadius: 8 }}>
            <p><strong>内容:</strong> {selectedShare.contentName}</p>
            <p><strong>接收方:</strong> {selectedShare.receiver}</p>
            <p><strong>权限:</strong> {(selectedShare.permissions || []).join(', ')}</p>
            </div>
            <p style={{ color: '#ff4d4f', marginTop: 8 }}>⚠️ 取消后，接收方将立即失去对该知识库的访问权限。</p>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default MyShares;
