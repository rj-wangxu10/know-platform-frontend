import React from 'react';
import { Card, Row, Col, Statistic, Input, List, Tag, Button, Space, Typography, Divider, Alert, Avatar } from 'antd';
import { SearchOutlined, BookOutlined, FileTextOutlined, StarOutlined, ShareAltOutlined, InboxOutlined, ClockCircleOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { currentUser, personalStat, recentDocs, favoriteDocs, knowledgeBases } from '../../mock';

const { Title, Text, Paragraph } = Typography;

const PersonalDashboard: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div>
      {/* User Info */}
      <Card style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Avatar size={48} style={{ backgroundColor: '#1890FF' }}>{currentUser.realName[0]}</Avatar>
          <div>
            <Title level={4} style={{ margin: 0 }}>{currentUser.realName}的个人空间</Title>
            <Text type="secondary">角色: {currentUser.roles.join(' | ')} | 部门: {currentUser.orgName}</Text>
          </div>
        </div>
      </Card>

      {/* Global Search */}
      <Card style={{ marginBottom: 16 }}>
        <Input.Search
          size="large"
          placeholder="搜索我有权限的知识..."
          prefix={<SearchOutlined />}
          enterButton="搜索"
          onSearch={(value) => navigate('/personal/search?q=' + encodeURIComponent(value))}
        />
        <Text type="secondary" style={{ fontSize: 12 }}>跨知识库全文检索，仅显示您有权限的内容</Text>
      </Card>

      {/* Stats Cards */}
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={4}>
          <Card>
            <Statistic title="可访问知识库" value={personalStat.accessibleKbs} prefix={<BookOutlined />} />
          </Card>
        </Col>
        <Col span={4}>
          <Card>
            <Statistic title="最近访问" value={personalStat.recentDocs} prefix={<ClockCircleOutlined />} />
          </Card>
        </Col>
        <Col span={4}>
          <Card>
            <Statistic title="我的收藏" value={personalStat.favorites} prefix={<StarOutlined />} />
          </Card>
        </Col>
        <Col span={4}>
          <Card>
            <Statistic title="我的分享" value={personalStat.myShares} prefix={<ShareAltOutlined />} />
          </Card>
        </Col>
        <Col span={4}>
          <Card>
            <Statistic title="分享给我" value={personalStat.sharedToMe} prefix={<InboxOutlined />} />
          </Card>
        </Col>
        <Col span={4}>
          <Card>
            <Statistic title="待接收分享" value={personalStat.pendingShares} prefix={<InboxOutlined />} valueStyle={{ color: '#FAAD14' }} />
          </Card>
        </Col>
      </Row>

      <Row gutter={16}>
        {/* Recent Docs */}
        <Col span={12}>
          <Card title="最近访问" extra={<Button type="link" onClick={() => navigate('/personal/search')}>查看全部</Button>} style={{ marginBottom: 16 }}>
            <List
              dataSource={recentDocs}
              renderItem={(item) => (
                <List.Item>
                  <List.Item.Meta
                    avatar={<FileTextOutlined style={{ fontSize: 20, color: '#1890FF' }} />}
                    title={<a>{item.name}</a>}
                    description={<Text type="secondary">{item.kbName} | {item.accessedAt}</Text>}
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>

        {/* Favorites */}
        <Col span={12}>
          <Card title="我的收藏" extra={<Button type="link">查看全部</Button>} style={{ marginBottom: 16 }}>
            <List
              grid={{ gutter: 16, column: 2 }}
              dataSource={favoriteDocs}
              renderItem={(item) => (
                <List.Item>
                  <Card size="small" hoverable>
                    <Space>
                      <StarOutlined style={{ color: '#FAAD14' }} />
                      <div>
                        <Text strong>{item.name}</Text>
                        <br />
                        <Text type="secondary" style={{ fontSize: 12 }}>{item.kbName}</Text>
                      </div>
                    </Space>
                    <div style={{ marginTop: 8 }}>
                      <Button size="small" type="link">取消收藏</Button>
                      <Button size="small" type="link">打开</Button>
                    </div>
                  </Card>
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>

      {/* Accessible Knowledge Bases */}
      <Card title="可访问的知识库" extra={<Button type="link" onClick={() => navigate('/knowledge/list')}>查看全部</Button>} style={{ marginBottom: 16 }}>
        <Row gutter={[16, 16]}>
          {knowledgeBases.slice(0, 4).map(kb => (
            <Col span={6} key={kb.id}>
              <Card size="small" hoverable onClick={() => navigate(`/knowledge/detail/${kb.id}`)}>
                <Space direction="vertical" style={{ width: '100%' }}>
                  <Space>
                    <span style={{ fontSize: 24 }}>{kb.icon}</span>
                    <Text strong>{kb.name}</Text>
                  </Space>
                  <Text type="secondary" style={{ fontSize: 12 }}>{kb.docCount}篇 | {kb.visibility === 'public' ? '公开' : kb.visibility === 'controlled' ? '受控' : '私有'}</Text>
                  <Button size="small" type="primary" block>进入</Button>
                </Space>
              </Card>
            </Col>
          ))}
        </Row>
      </Card>

      {/* Pending Review */}
      <Alert
        type="warning"
        message="3篇文档待审核 (您是法规审核员)"
        description={
          <div>
            <div>• 《数据安全法实施细则》- 待审核</div>
            <div>• 《个人信息保护法指南》- 待审核</div>
            <div>• 《网络安全法解读》- 待审核</div>
          </div>
        }
        action={<Button type="primary" size="small">前往审核</Button>}
        style={{ marginBottom: 16 }}
      />

      {/* Pending Shares */}
      <Card title="分享给我 (待接收)" style={{ marginBottom: 16 }}>
        <Card size="small" style={{ background: '#FAFAFA' }}>
          <Space>
            <InboxOutlined style={{ fontSize: 24, color: '#FAAD14' }} />
            <div>
              <Text strong>李四分享了《微前端架构方案》给您</Text>
              <br />
              <Text type="secondary">权限: 查看+下载 | 消息: "请审阅这个方案"</Text>
            </div>
          </Space>
          <div style={{ marginTop: 8, textAlign: 'right' }}>
            <Space>
              <Button type="primary" size="small">立即查看</Button>
              <Button size="small">稍后</Button>
              <Button size="small" danger>拒绝</Button>
            </Space>
          </div>
        </Card>
      </Card>
    </div>
  );
};

export default PersonalDashboard;
