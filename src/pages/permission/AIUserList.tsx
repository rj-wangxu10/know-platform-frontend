import React, { useState } from 'react';
import { Card, Table, Button, Space, Tag, Input, Select, Row, Col, Typography, Drawer, Form, Radio, InputNumber, message } from 'antd';
import { PlusOutlined, SearchOutlined, EditOutlined, DeleteOutlined, RobotOutlined } from '@ant-design/icons';
import { aiUsers } from '../../mock';

const { Title, Text } = Typography;

const AIUserList: React.FC = () => {
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [editAI, setEditAI] = useState<any>(null);

  const typeMap: Record<string, { icon: string; color: string; text: string }> = {
    agent: { icon: '🤖', color: 'blue', text: 'Agent' },
    mcp: { icon: '🔌', color: 'purple', text: 'MCP' },
    skill: { icon: '⚡', color: 'cyan', text: 'Skill' },
    api_client: { icon: '🔗', color: 'green', text: 'API Client' },
  };

  const columns = [
    {
      title: 'AI使用者',
      key: 'name',
      render: (_: unknown, r: any) => (
        <Space>
          <span style={{ fontSize: 20 }}>{typeMap[r.type]?.icon}</span>
          <div>
            <Text strong>{r.name}</Text>
            <br />
            <Text type="secondary" style={{ fontSize: 12 }}>{r.roleName}</Text>
          </div>
        </Space>
      ),
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      render: (t: string) => <Tag color={typeMap[t]?.color}>{typeMap[t]?.icon} {typeMap[t]?.text}</Tag>,
    },
    { title: 'API Key', dataIndex: 'apiKey', key: 'apiKey', render: (k: string) => <Text code style={{ fontSize: 12 }}>{k}</Text> },
    { title: '关联知识库', key: 'kbCount', render: (_: unknown, r: any) => r.accessibleKbs?.length || 0 },
    {
      title: 'QPS限制',
      key: 'limit',
      render: (_: unknown, r: any) => <Text>{r.accessLimits?.qpsLimit || '无限制'}</Text>,
    },
    {
      title: '认证方式',
      dataIndex: 'authMethod',
      key: 'authMethod',
      render: (m: string) => <Tag>{m === 'api_key' ? 'API Key' : 'OAuth2'}</Tag>,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (s: string) => <Tag color={s === 'active' ? 'green' : 'red'}>{s === 'active' ? '●正常' : '●禁用'}</Tag>,
    },
    {
      title: '操作',
      key: 'action',
      render: (_: unknown, r: any) => (
        <Space>
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => { setEditAI(r); setDrawerVisible(true); }}>编辑</Button>
          <Button type="link" size="small">查看日志</Button>
          <Button type="link" size="small" danger icon={<DeleteOutlined />}>禁用</Button>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
        <Col><Title level={4}>AI使用者管理</Title></Col>
        <Col><Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditAI(null); setDrawerVisible(true); }}>注册AI使用者</Button></Col>
      </Row>

      <Card>
        <Row gutter={16} style={{ marginBottom: 16 }}>
          <Col span={6}><Input placeholder="搜索名称/AppID" prefix={<SearchOutlined />} allowClear /></Col>
          <Col span={6}>
            <Select placeholder="类型" style={{ width: '100%' }} allowClear>
              <Select.Option value="agent">Agent</Select.Option>
              <Select.Option value="copilot">Copilot</Select.Option>
              <Select.Option value="workflow">Workflow</Select.Option>
              <Select.Option value="rag_app">RAG应用</Select.Option>
            </Select>
          </Col>
          <Col span={6}>
            <Select placeholder="状态" style={{ width: '100%' }} allowClear>
              <Select.Option value="active">正常</Select.Option>
              <Select.Option value="disabled">禁用</Select.Option>
            </Select>
          </Col>
        </Row>
        <Table columns={columns} dataSource={aiUsers} rowKey="id" pagination={{ pageSize: 10, showTotal: (t) => `共 ${t} 条` }} />
      </Card>

      <Drawer
        title={editAI ? '编辑AI使用者' : '注册AI使用者'}
        open={drawerVisible}
        onClose={() => setDrawerVisible(false)}
        width={520}
        extra={<Button type="primary" onClick={() => { setDrawerVisible(false); message.success(editAI ? '更新成功' : '注册成功，API Key已生成'); }}>保存</Button>}
      >
        <Form layout="vertical" initialValues={editAI || {}}>
          <Form.Item label="名称" name="name" rules={[{ required: true }]}><Input placeholder="如: Code-Review-Agent" /></Form.Item>
          <Form.Item label="类型" name="type" rules={[{ required: true }]}>
            <Radio.Group>
              <Radio value="agent">🤖 Agent</Radio>
              <Radio value="mcp">🔌 MCP</Radio>
              <Radio value="skill">⚡ Skill</Radio>
              <Radio value="api_client">🔗 API Client</Radio>
            </Radio.Group>
          </Form.Item>
          <Form.Item label="描述" name="description"><Input.TextArea rows={2} placeholder="AI使用者用途描述..." /></Form.Item>
          <Form.Item label="回调URL" name="callbackUrl"><Input placeholder="https://..." /></Form.Item>

          <Form.Item label="QPS限制" name="qpsLimit">
            <Space>
              <InputNumber defaultValue={100} min={1} />
              <Text>次/秒</Text>
            </Space>
          </Form.Item>

          <Form.Item label="授权知识库">
            <Select mode="multiple" placeholder="选择授权的知识库">
              <Select.Option value="kb001">研发过程文档库</Select.Option>
              <Select.Option value="kb002">生产设计文档库</Select.Option>
              <Select.Option value="kb003">法律法规库</Select.Option>
              <Select.Option value="kb004">技术规范库</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item label="状态" name="status">
            <Radio.Group defaultValue="active">
              <Radio value="active">正常</Radio>
              <Radio value="disabled">禁用</Radio>
            </Radio.Group>
          </Form.Item>

          {editAI && (
            <div style={{ padding: 12, background: '#FAFAFA', borderRadius: 8 }}>
              <Text strong>API Key:</Text>
              <br />
              <Text code copyable>{editAI.apiKey}</Text>
              <br />
              <Text type="secondary" style={{ fontSize: 12 }}>⚠️ 请妥善保管 API Key，泄露后请立即重置</Text>
            </div>
          )}
        </Form>
      </Drawer>
    </div>
  );
};

export default AIUserList;
