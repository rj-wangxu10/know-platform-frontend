import React, { useState } from 'react';
import { Card, Row, Col, Typography, Space, Tag, Button, Input, Select, InputNumber, Slider, Table, Divider, Progress, Statistic } from 'antd';
import { SearchOutlined, ExperimentOutlined, ThunderboltOutlined } from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import { knowledgeBases } from '../../mock';

const { Title, Text, Paragraph } = Typography;

const RetrievalTest: React.FC = () => {
  const { kbId } = useParams();
  const kb = knowledgeBases.find(k => k.id === kbId) || knowledgeBases[0];
  const [query, setQuery] = useState('');
  const [searched, setSearched] = useState(false);

  const results = [
    { id: 'r1', docName: 'React最佳实践指南.pdf', chunkIndex: 3, content: 'React Hooks 是 React 16.8 引入的特性，允许在函数组件中使用状态和生命周期等特性...', score: 0.95, keywords: ['Hooks', 'useState'] },
    { id: 'r2', docName: '前端性能优化方案.docx', chunkIndex: 1, content: '使用 useMemo 和 useCallback 避免不必要的计算和重新渲染，是 React 性能优化的关键手段...', score: 0.87, keywords: ['useMemo', 'useCallback'] },
    { id: 'r3', docName: '组件设计规范.pdf', chunkIndex: 5, content: '组件化设计是 React 的核心理念，通过将 UI 拆分为独立、可复用的组件来构建复杂界面...', score: 0.82, keywords: ['组件化', '复用'] },
    { id: 'r4', docName: 'React最佳实践指南.pdf', chunkIndex: 1, content: 'React 是一个用于构建用户界面的 JavaScript 库，采用声明式编程范式...', score: 0.78, keywords: ['React', '声明式'] },
    { id: 'r5', docName: '前端性能优化方案.docx', chunkIndex: 3, content: '虚拟列表 (react-window) 可以有效处理大量数据的渲染性能问题...', score: 0.71, keywords: ['虚拟列表', '性能'] },
  ];

  const handleSearch = () => {
    if (query.trim()) setSearched(true);
  };

  return (
    <div>
      <Card style={{ marginBottom: 16 }}>
        <Space>
          <span style={{ fontSize: 24 }}>{kb.icon}</span>
          <div>
            <Title level={5} style={{ margin: 0 }}>检索测试: {kb.name}</Title>
            <Text type="secondary">嵌入模型: {kb.embeddingModel} | 重排序: BAAI/bge-reranker-v2-m3</Text>
          </div>
        </Space>
      </Card>

      <Card style={{ marginBottom: 16 }}>
        <Row gutter={16} align="middle">
          <Col span={16}>
            <Input.Search
              size="large"
              placeholder="输入检索问题，如: React Hooks 有哪些常用 API？"
              prefix={<SearchOutlined />}
              enterButton={<><ExperimentOutlined /> 检索</>}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onSearch={handleSearch}
            />
          </Col>
          <Col span={8}>
            <Row gutter={8}>
              <Col span={8}>
                <Text strong>检索模式:</Text>
                <Select defaultValue="hybrid" style={{ width: '100%' }}>
                  <Select.Option value="hybrid">混合检索</Select.Option>
                  <Select.Option value="vector">向量检索</Select.Option>
                  <Select.Option value="keyword">关键词检索</Select.Option>
                </Select>
              </Col>
              <Col span={8}>
                <Text strong>Top K:</Text>
                <InputNumber defaultValue={5} min={1} max={20} style={{ width: '100%' }} />
              </Col>
              <Col span={8}>
                <Text strong>相似度阈值:</Text>
                <Slider min={0} max={1} step={0.05} defaultValue={0.5} />
              </Col>
            </Row>
          </Col>
        </Row>
      </Card>

      {searched && (
        <>
          <Row gutter={16} style={{ marginBottom: 16 }}>
            <Col span={6}>
              <Card size="small">
                <Statistic title="检索耗时" value={45} suffix="ms" prefix={<ThunderboltOutlined />} />
              </Card>
            </Col>
            <Col span={6}>
              <Card size="small">
                <Statistic title="召回分块数" value={5} suffix="个" />
              </Card>
            </Col>
            <Col span={6}>
              <Card size="small">
                <Statistic title="平均相似度" value={0.83} precision={2} />
              </Card>
            </Col>
            <Col span={6}>
              <Card size="small">
                <Statistic title="重排序后Top1" value={0.95} precision={2} />
              </Card>
            </Col>
          </Row>

          <Card title={`检索结果 (${results.length})`}>
            <Table
              dataSource={results}
              rowKey="id"
              pagination={false}
              columns={[
                {
                  title: '排名',
                  key: 'rank',
                  width: 60,
                  render: (_: unknown, _r: any, i: number) => <Tag color={i === 0 ? 'gold' : i === 1 ? 'default' : 'default'}>{i + 1}</Tag>,
                },
                {
                  title: '相似度',
                  dataIndex: 'score',
                  key: 'score',
                  width: 120,
                  render: (s: number) => (
                    <div>
                      <Progress percent={s * 100} size="small" format={() => s.toFixed(2)} />
                    </div>
                  ),
                },
                {
                  title: '文档',
                  dataIndex: 'docName',
                  key: 'docName',
                  width: 200,
                  render: (t: string) => <Text strong style={{ fontSize: 12 }}>{t}</Text>,
                },
                {
                  title: '分块#',
                  dataIndex: 'chunkIndex',
                  key: 'chunkIndex',
                  width: 60,
                },
                {
                  title: '内容',
                  dataIndex: 'content',
                  key: 'content',
                  render: (c: string) => <Paragraph style={{ fontSize: 12, margin: 0 }}>{c}</Paragraph>,
                },
                {
                  title: '关键词',
                  dataIndex: 'keywords',
                  key: 'keywords',
                  width: 150,
                  render: (kws: string[]) => kws.map(k => <Tag key={k} color="blue" style={{ marginBottom: 2 }}>{k}</Tag>),
                },
              ]}
            />
          </Card>
        </>
      )}

      {!searched && (
        <Card>
          <div style={{ textAlign: 'center', padding: '40px 0' }}>
            <ExperimentOutlined style={{ fontSize: 48, color: '#d9d9d9' }} />
            <Title level={4} type="secondary">输入问题开始检索测试</Title>
            <Text type="secondary">支持混合检索、向量检索和关键词检索三种模式</Text>
          </div>
        </Card>
      )}
    </div>
  );
};

export default RetrievalTest;
