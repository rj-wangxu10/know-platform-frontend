import React, { useState } from 'react';
import { Card, Input, Row, Col, Select, Checkbox, List, Tag, Button, Space, Typography, Divider } from 'antd';
import { SearchOutlined, StarOutlined, DownloadOutlined, FileTextOutlined } from '@ant-design/icons';
import { useSearchParams } from 'react-router-dom';
import { searchResults } from '../../mock';

const { Text, Paragraph } = Typography;

const GlobalSearch: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');

  return (
    <div>
      <Card style={{ marginBottom: 16 }}>
        <Input.Search
          size="large"
          placeholder="搜索我有权限的知识..."
          prefix={<SearchOutlined />}
          enterButton="搜索"
          defaultValue={query}
          onSearch={(v) => setQuery(v)}
          style={{ marginBottom: 16 }}
        />
        <Row gutter={16}>
          <Col span={6}>
            <Text strong>知识库:</Text>
            <Select mode="multiple" style={{ width: '100%' }} placeholder="全部" defaultValue={['kb001']}>
              <Select.Option value="kb001">研发过程文档库</Select.Option>
              <Select.Option value="kb004">技术规范库</Select.Option>
              <Select.Option value="kb003">法律法规库</Select.Option>
            </Select>
          </Col>
          <Col span={6}>
            <Text strong>分类:</Text>
            <Select mode="multiple" style={{ width: '100%' }} placeholder="全部" defaultValue={['cat-fe']}>
              <Select.Option value="cat-fe">前端技术</Select.Option>
              <Select.Option value="cat-be">后端技术</Select.Option>
              <Select.Option value="cat-algo">算法技术</Select.Option>
            </Select>
          </Col>
          <Col span={6}>
            <Text strong>类型:</Text>
            <Select mode="multiple" style={{ width: '100%' }} placeholder="全部" defaultValue={['PDF', 'DOCX']}>
              <Select.Option value="PDF">PDF</Select.Option>
              <Select.Option value="DOCX">DOCX</Select.Option>
              <Select.Option value="PNG">图片</Select.Option>
              <Select.Option value="MP4">视频</Select.Option>
            </Select>
          </Col>
          <Col span={6}>
            <Text strong>时间:</Text>
            <Select style={{ width: '100%' }} placeholder="全部" defaultValue="week">
              <Select.Option value="week">近一周</Select.Option>
              <Select.Option value="month">近一月</Select.Option>
              <Select.Option value="year">近一年</Select.Option>
            </Select>
          </Col>
        </Row>
      </Card>

      <Card title={`找到 ${searchResults.length} 条结果 (0.15s)`}>
        <List
          dataSource={searchResults}
          renderItem={(item) => (
            <List.Item>
              <div style={{ width: '100%' }}>
                <Space style={{ marginBottom: 4 }}>
                  <FileTextOutlined style={{ color: '#1890FF' }} />
                  <Text strong style={{ fontSize: 16 }}>{item.docName}</Text>
                  <Tag color="gold">⭐ {item.score}</Tag>
                </Space>
                <br />
                <Text type="secondary" style={{ fontSize: 12 }}>
                  {item.kbName} &gt; {item.category}
                </Text>
                <Paragraph style={{ margin: '8px 0' }}>
                  ...{item.content}...
                </Paragraph>
                <Space>
                  <Text type="secondary" style={{ fontSize: 12 }}>{item.author} | {item.createdAt} | {item.format} | {item.size}</Text>
                </Space>
                <div style={{ marginTop: 8 }}>
                  <Space>
                    <Button size="small" type="primary">打开</Button>
                    <Button size="small" icon={<StarOutlined />}>收藏</Button>
                    {item.canDownload && <Button size="small" icon={<DownloadOutlined />}>下载</Button>}
                  </Space>
                </div>
              </div>
            </List.Item>
          )}
        />
      </Card>
    </div>
  );
};

export default GlobalSearch;
