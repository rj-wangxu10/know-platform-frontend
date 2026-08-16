import React from 'react';
import { Card, Table, Button, Space, Tag, Input, Select, Row, Col, Typography } from 'antd';
import { PlusOutlined, SearchOutlined, SettingOutlined, UploadOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { knowledgeBases } from '../../mock';
import type { KnowledgeBase } from '../../types';

const { Title } = Typography;

const KnowledgeBaseList: React.FC = () => {
  const navigate = useNavigate();

  const columns = [
    {
      title: '序号',
      key: 'index',
      width: 60,
      render: (_: unknown, __: unknown, index: number) => index + 1,
    },
    {
      title: '知识库',
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: KnowledgeBase) => (
        <Space>
          <span style={{ fontSize: 20 }}>{record.icon}</span>
          <a onClick={() => navigate(`/knowledge/detail/${record.id}`)}>{text}</a>
        </Space>
      ),
    },
    { title: '文档数', dataIndex: 'docCount', key: 'docCount' },
    { title: '分块数', dataIndex: 'chunkCount', key: 'chunkCount' },
    { title: '嵌入模型', dataIndex: 'embeddingModel', key: 'embeddingModel', ellipsis: true },
    {
      title: '可见性',
      dataIndex: 'visibility',
      key: 'visibility',
      render: (v: string) => {
        const map: Record<string, { color: string; text: string }> = {
          public: { color: 'green', text: '公开' },
          controlled: { color: 'orange', text: '受控' },
          private: { color: 'red', text: '私有' },
        };
        const item = map[v] || map.controlled;
        return <Tag color={item.color}>{item.text}</Tag>;
      },
    },
    { title: '更新时间', dataIndex: 'updatedAt', key: 'updatedAt' },
    {
      title: '操作',
      key: 'action',
      render: (_: unknown, record: KnowledgeBase) => (
        <Space>
          <Button type="link" size="small" onClick={() => navigate(`/knowledge/detail/${record.id}`)}>详情</Button>
          <Button type="link" size="small" icon={<UploadOutlined />} onClick={() => navigate(`/knowledge/upload/${record.id}`)}>上传</Button>
          <Button type="link" size="small" onClick={() => navigate(`/knowledge/retrieval-test/${record.id}`)}>检索测试</Button>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
        <Col>
          <Title level={4}>知识库列表</Title>
        </Col>
        <Col>
          <Space>
            <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate('/knowledge/create')}>新建知识库</Button>
            <Button icon={<SettingOutlined />} onClick={() => navigate('/knowledge/templates')}>切块模板管理</Button>
          </Space>
        </Col>
      </Row>

      <Card>
        <Row gutter={16} style={{ marginBottom: 16 }}>
          <Col span={6}>
            <Select placeholder="选择分类" style={{ width: '100%' }} allowClear>
              <Select.Option value="cat-rd">研发文档</Select.Option>
              <Select.Option value="cat-prod">生产文档</Select.Option>
              <Select.Option value="cat-law">法规文档</Select.Option>
            </Select>
          </Col>
          <Col span={6}>
            <Select placeholder="可见性" style={{ width: '100%' }} allowClear>
              <Select.Option value="public">公开</Select.Option>
              <Select.Option value="controlled">受控</Select.Option>
              <Select.Option value="private">私有</Select.Option>
            </Select>
          </Col>
          <Col span={6}>
            <Input placeholder="搜索知识库名称" prefix={<SearchOutlined />} allowClear />
          </Col>
        </Row>
        <Table
          columns={columns}
          dataSource={knowledgeBases}
          rowKey="id"
          pagination={{ total: knowledgeBases.length, pageSize: 10, showTotal: (t) => `共 ${t} 条` }}
        />
      </Card>
    </div>
  );
};

export default KnowledgeBaseList;
