import React, { useState } from 'react';
import { Card, Row, Col, Typography, Space, Tag, Button, Input, Select, Table, Divider, Tabs } from 'antd';
import { FileTextOutlined, ZoomOutOutlined, DownloadOutlined } from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import { documents } from '../../mock';

const { Title, Text, Paragraph } = Typography;

const ChunkPreview: React.FC = () => {
  const { docId } = useParams();
  const navigate = useNavigate();
  const doc = documents.find(d => d.id === docId) || documents[0];
  const [selectedChunk, setSelectedChunk] = useState<any>(null);

  // Mock chunks
  const chunks = [
    { id: 'c1', index: 1, content: 'React 是一个用于构建用户界面的 JavaScript 库，由 Facebook 开发并开源。它采用声明式编程范式，通过组件化的方式构建复杂的 UI 界面...', tokens: 487, keywords: ['React', '声明式', '组件化'], page: 1 },
    { id: 'c2', index: 2, content: 'React 的核心概念包括：1) 虚拟 DOM (Virtual DOM) - 通过在内存中维护一个轻量级的 DOM 副本，减少直接操作真实 DOM 的性能开销...', tokens: 512, keywords: ['虚拟DOM', 'JSX', '状态'], page: 1 },
    { id: 'c3', index: 3, content: 'React Hooks 是 React 16.8 引入的特性，允许在函数组件中使用状态和生命周期等特性。常用的 Hooks 包括 useState、useEffect、useMemo、useCallback...', tokens: 498, keywords: ['Hooks', 'useState', 'useEffect'], page: 2 },
    { id: 'c4', index: 4, content: 'React 的性能优化策略包括：1) 使用 React.memo 进行组件记忆化 2) 使用 useMemo 和 useCallback 避免不必要的计算和重新渲染...', tokens: 456, keywords: ['性能优化', 'memo', '渲染'], page: 3 },
    { id: 'c5', index: 5, content: 'React Router 是 React 生态中最流行的路由库，支持声明式路由配置、嵌套路由、动态路由参数、懒加载等功能...', tokens: 423, keywords: ['Router', '路由', '懒加载'], page: 4 },
  ];

  const chunkColumns = [
    {
      title: '#',
      dataIndex: 'index',
      key: 'index',
      width: 50,
      render: (i: number) => <Text strong>{i}</Text>,
    },
    {
      title: '内容预览',
      dataIndex: 'content',
      key: 'content',
      render: (c: string) => <Text style={{ fontSize: 12 }}>{c.substring(0, 80)}...</Text>,
    },
    {
      title: 'Tokens',
      dataIndex: 'tokens',
      key: 'tokens',
      width: 80,
      render: (t: number) => <Tag>{t}</Tag>,
    },
    {
      title: '关键词',
      dataIndex: 'keywords',
      key: 'keywords',
      width: 200,
      render: (kws: string[]) => kws.map(k => <Tag key={k} color="blue" style={{ marginBottom: 2 }}>{k}</Tag>),
    },
    {
      title: '页码',
      dataIndex: 'page',
      key: 'page',
      width: 60,
    },
  ];

  return (
    <div>
      <Card style={{ marginBottom: 16 }}>
        <Row align="middle" justify="space-between">
          <Col>
            <Space>
              <FileTextOutlined style={{ fontSize: 24, color: '#1890FF' }} />
              <div>
                <Title level={5} style={{ margin: 0 }}>{doc.name}</Title>
                <Text type="secondary">
                  {doc.size} | {doc.format} | {doc.chunkCount} 个分块 | 上传者: {doc.uploader}
                </Text>
              </div>
            </Space>
          </Col>
          <Col>
            <Space>
              <Button icon={<ZoomOutOutlined />}>缩小</Button>
              <Button icon={<ZoomOutOutlined />}>放大</Button>
              <Button icon={<DownloadOutlined />}>下载原文</Button>
            </Space>
          </Col>
        </Row>
      </Card>

      <Row gutter={16}>
        <Col span={14}>
          <Card
            title="文档预览"
            extra={<Space><Text type="secondary">第 1 / 5 页</Text><Button size="small">上一页</Button><Button size="small">下一页</Button></Space>}
            style={{ height: 'calc(100vh - 280px)', overflow: 'auto' }}
          >
            <div style={{ background: '#FAFAFA', padding: 24, borderRadius: 8 }}>
              <Title level={4}>React 最佳实践指南</Title>
              <Paragraph>
                React 是一个用于构建用户界面的 JavaScript 库，由 Facebook 开发并开源。它采用声明式编程范式，通过组件化的方式构建复杂的 UI 界面。
              </Paragraph>
              <Paragraph>
                React 的核心概念包括：1) 虚拟 DOM (Virtual DOM) - 通过在内存中维护一个轻量级的 DOM 副本，减少直接操作真实 DOM 的性能开销。
                2) JSX - 一种 JavaScript 的语法扩展，允许在 JavaScript 中编写类似 HTML 的标记。3) 组件 - React 应用由组件构成，组件可以是函数组件或类组件。
                4) 状态 (State) 和属性 (Props) - State 是组件内部的数据，Props 是父组件传递给子组件的数据。
              </Paragraph>
              <Paragraph>
                React Hooks 是 React 16.8 引入的特性，允许在函数组件中使用状态和生命周期等特性。常用的 Hooks 包括 useState、useEffect、useMemo、useCallback 等。
              </Paragraph>
              <Paragraph>
                React 的性能优化策略包括：1) 使用 React.memo 进行组件记忆化 2) 使用 useMemo 和 useCallback 避免不必要的计算和重新渲染 3) 虚拟列表 (react-window) 4) 懒加载组件 (React.lazy)。
              </Paragraph>
              <Paragraph>
                React Router 是 React 生态中最流行的路由库，支持声明式路由配置、嵌套路由、动态路由参数、懒加载等功能。
              </Paragraph>
            </div>
          </Card>
        </Col>

        <Col span={10}>
          <Card
            title={`分块列表 (${chunks.length})`}
            style={{ height: 'calc(100vh - 280px)', overflow: 'auto' }}
          >
            <Table
              size="small"
              columns={chunkColumns}
              dataSource={chunks}
              rowKey="id"
              pagination={false}
              onRow={(r) => ({ onClick: () => setSelectedChunk(r) })}
              rowClassName={(r) => selectedChunk?.id === r.id ? 'ant-table-row-selected' : ''}
            />
            {selectedChunk && (
              <div style={{ marginTop: 16, padding: 12, background: '#E6F7FF', borderRadius: 8 }}>
                <Text strong>分块 #{selectedChunk.index} 详情</Text>
                <Divider style={{ margin: '8px 0' }} />
                <Paragraph style={{ fontSize: 12 }}>{selectedChunk.content}</Paragraph>
                <Text type="secondary" style={{ fontSize: 12 }}>Tokens: {selectedChunk.tokens} | 页码: {selectedChunk.page}</Text>
              </div>
            )}
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default ChunkPreview;
