import React, { useState } from 'react';
import { Card, Row, Col, Typography, Space, Tag, Button, Table, Modal, Form, Input, Select, Switch, InputNumber, message } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, ThunderboltOutlined, ExperimentOutlined, ApiOutlined } from '@ant-design/icons';
import { modelProviders } from '../../mock';

const { Title, Text } = Typography;

const ModelProviderList: React.FC = () => {
  const [modalVisible, setModalVisible] = useState(false);
  const [editProvider, setEditProvider] = useState<any>(null);

  const columns = [
    {
      title: '模型提供商',
      key: 'name',
      render: (_: unknown, r: any) => (
        <Space>
          <ApiOutlined style={{ fontSize: 24, color: '#1890FF' }} />
          <div>
            <Text strong>{r.name}</Text>
            <br />
            <Text type="secondary" style={{ fontSize: 12 }}>{r.apiBase}</Text>
          </div>
        </Space>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (s: string) => <Tag color={s === 'active' ? 'green' : 'red'}>{s === 'active' ? '●正常' : '●异常'}</Tag>,
    },
    { title: '模型数', key: 'modelCount', render: (_: unknown, r: any) => r.models?.length || 0 },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      render: (t: string) => <Tag color="blue">{t}</Tag>,
    },
    {
      title: '操作',
      key: 'action',
      render: (_: unknown, r: any) => (
        <Space>
          <Button type="link" size="small" icon={<ExperimentOutlined />} onClick={() => message.info('测试连接中...')}>测试</Button>
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => { setEditProvider(r); setModalVisible(true); }}>编辑</Button>
          <Button type="link" size="small" danger icon={<DeleteOutlined />}>删除</Button>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
        <Col><Title level={4}>模型提供商管理</Title></Col>
        <Col><Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditProvider(null); setModalVisible(true); }}>添加提供商</Button></Col>
      </Row>

      <Card>
        <Table columns={columns} dataSource={modelProviders} rowKey="id" pagination={false} />
      </Card>

      <Modal
        title={editProvider ? '编辑模型提供商' : '添加模型提供商'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        onOk={() => { setModalVisible(false); message.success(editProvider ? '更新成功' : '添加成功'); }}
        width={560}
      >
        <Form layout="vertical" initialValues={editProvider || {}}>
          <Form.Item label="提供商名称" name="name" rules={[{ required: true }]}><Input placeholder="如: 智源研究院" /></Form.Item>
          <Form.Item label="API Base URL" name="apiBase" rules={[{ required: true }]}><Input placeholder="https://api.example.com/v1" /></Form.Item>
          <Form.Item label="API Key" name="apiKey" rules={[{ required: true }]}><Input.Password placeholder="sk-..." /></Form.Item>
          <Form.Item label="类型" name="type">
            <Select defaultValue="openai_compatible">
              <Select.Option value="openai_compatible">OpenAI兼容</Select.Option>
              <Select.Option value="custom">自定义</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item label="并发数限制" name="maxConcurrency"><InputNumber defaultValue={10} min={1} max={100} /></Form.Item>
          <Form.Item label="超时时间(秒)" name="timeout"><InputNumber defaultValue={30} min={5} max={300} /></Form.Item>
          <Form.Item label="启用状态" name="status" valuePropName="checked"><Switch defaultChecked /></Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ModelProviderList;
