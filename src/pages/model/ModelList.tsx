import React, { useState } from 'react';
import { Card, Table, Button, Space, Tag, Input, Select, Row, Col, Typography, Modal, Form, InputNumber, Switch, message } from 'antd';
import { PlusOutlined, SearchOutlined, EditOutlined, DeleteOutlined, ExperimentOutlined, ThunderboltOutlined } from '@ant-design/icons';
import { modelProviders } from '../../mock';

const { Title, Text } = Typography;

const ModelList: React.FC = () => {
  const [modalVisible, setModalVisible] = useState(false);
  const [editModel, setEditModel] = useState<any>(null);

  // Flatten all models from all providers
  const allModels = modelProviders.flatMap(p =>
    (p.models || []).map(m => ({ ...m, providerName: p.name }))
  );

  const columns = [
    {
      title: '模型名称',
      dataIndex: 'name',
      key: 'name',
      render: (t: string, r: any) => (
        <Space>
          <ThunderboltOutlined style={{ color: '#1890FF' }} />
          <div>
            <Text strong>{t}</Text>
            <br />
            <Text type="secondary" style={{ fontSize: 12 }}>{r.id}</Text>
          </div>
        </Space>
      ),
    },
    {
      title: '提供商',
      key: 'provider',
      render: (_: unknown, r: any) => <Space><Text>{r.providerName}</Text></Space>,
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      render: (t: string) => {
        const map: Record<string, { color: string; text: string }> = {
          embedding: { color: 'blue', text: '嵌入' },
          chat: { color: 'green', text: '对话' },
          vision: { color: 'purple', text: '视觉' },
          reranker: { color: 'orange', text: '重排序' },
          asr: { color: 'cyan', text: '语音' },
        };
        const item = map[t] || { color: 'default', text: t };
        return <Tag color={item.color}>{item.text}</Tag>;
      },
    },
    { title: '维度', dataIndex: 'dimension', key: 'dimension', render: (d: number) => d ? <Text>{d}</Text> : <Text type="secondary">-</Text> },
    { title: '最大Token', dataIndex: 'maxToken', key: 'maxToken', render: (t: number) => t ? <Text>{t}</Text> : <Text type="secondary">-</Text> },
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
          <Button type="link" size="small" icon={<ExperimentOutlined />} onClick={() => message.info(`测试模型: ${r.name}`)}>测试</Button>
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => { setEditModel(r); setModalVisible(true); }}>编辑</Button>
          <Button type="link" size="small" danger icon={<DeleteOutlined />}>删除</Button>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
        <Col><Title level={4}>模型列表</Title></Col>
        <Col><Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditModel(null); setModalVisible(true); }}>添加模型</Button></Col>
      </Row>

      <Card>
        <Row gutter={16} style={{ marginBottom: 16 }}>
          <Col span={6}><Input placeholder="搜索模型名称" prefix={<SearchOutlined />} allowClear /></Col>
          <Col span={6}>
            <Select placeholder="提供商" style={{ width: '100%' }} allowClear>
              {modelProviders.map(p => <Select.Option key={p.id} value={p.id}>{p.name}</Select.Option>)}
            </Select>
          </Col>
          <Col span={6}>
            <Select placeholder="类型" style={{ width: '100%' }} allowClear>
              <Select.Option value="embedding">嵌入模型</Select.Option>
              <Select.Option value="chat">对话模型</Select.Option>
              <Select.Option value="vision">视觉模型</Select.Option>
              <Select.Option value="reranker">重排序模型</Select.Option>
              <Select.Option value="asr">语音模型</Select.Option>
            </Select>
          </Col>
          <Col span={6}>
            <Select placeholder="状态" style={{ width: '100%' }} allowClear>
              <Select.Option value="active">正常</Select.Option>
              <Select.Option value="disabled">禁用</Select.Option>
            </Select>
          </Col>
        </Row>
        <Table columns={columns} dataSource={allModels} rowKey="id" pagination={{ pageSize: 10, showTotal: (t) => `共 ${t} 条` }} />
      </Card>

      <Modal
        title={editModel ? '编辑模型' : '添加模型'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        onOk={() => { setModalVisible(false); message.success(editModel ? '更新成功' : '添加成功'); }}
        width={520}
      >
        <Form layout="vertical" initialValues={editModel || {}}>
          <Form.Item label="模型名称" name="name" rules={[{ required: true }]}><Input placeholder="如: BAAI/bge-large-zh-v1.5" /></Form.Item>
          <Form.Item label="提供商" name="providerId" rules={[{ required: true }]}>
            <Select placeholder="选择提供商">
              {modelProviders.map(p => <Select.Option key={p.id} value={p.id}>{p.name}</Select.Option>)}
            </Select>
          </Form.Item>
          <Form.Item label="类型" name="type" rules={[{ required: true }]}>
            <Select placeholder="选择类型">
              <Select.Option value="embedding">嵌入模型</Select.Option>
              <Select.Option value="chat">对话模型</Select.Option>
              <Select.Option value="vision">视觉模型</Select.Option>
              <Select.Option value="reranker">重排序模型</Select.Option>
              <Select.Option value="asr">语音模型</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item label="向量维度" name="dimension"><InputNumber placeholder="如: 1024" min={0} /></Form.Item>
          <Form.Item label="最大Token数" name="maxToken"><InputNumber placeholder="如: 512" min={1} /></Form.Item>
          <Form.Item label="启用状态" name="status" valuePropName="checked"><Switch defaultChecked /></Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ModelList;
