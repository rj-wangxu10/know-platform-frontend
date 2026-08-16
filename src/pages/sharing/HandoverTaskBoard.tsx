import React from 'react';
import { Card, Table, Button, Space, Tag, Input, Row, Col, Typography, Tabs, Badge } from 'antd';
import { PlusOutlined, SearchOutlined, SwapOutlined, ClockCircleOutlined, CheckCircleOutlined, ExclamationCircleOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { handoverTasks } from '../../mock';

const { Title, Text } = Typography;

const HandoverTaskBoard: React.FC = () => {
  const navigate = useNavigate();

  const allTasks = [
    ...handoverTasks,
    // Add some mock tasks for other statuses
    { id: 'ht003', taskNo: '#2026-005', fromUser: '周八', fromOrg: '研发中心', toUser: '吴九', toOrg: '研发中心', reason: '离职', deadline: '2026-02-28', status: 'completed', priority: 'medium', assets: { knowledgeBases: [], documents: [], shares: [], templates: [], favorites: [], reviews: [], userGroups: [], aiUsers: [] } },
    { id: 'ht004', taskNo: '#2026-006', fromUser: '郑十', fromOrg: '法务部', toUser: '王五', toOrg: '合规部', reason: '调岗', deadline: '2026-02-20', status: 'overdue', priority: 'low', assets: { knowledgeBases: [], documents: [], shares: [], templates: [], favorites: [], reviews: [], userGroups: [], aiUsers: [] } },
  ];

  const getAssetCount = (task: any) => {
    const a = task.assets;
    if (!a) return 0;
    return (a.knowledgeBases?.length || 0) + (a.documents?.length || 0) + (a.shares?.length || 0) + (a.templates?.length || 0) + (a.favorites?.length || 0) + (a.reviews?.length || 0) + (a.userGroups?.length || 0) + (a.aiUsers?.length || 0);
  };

  const columns = [
    {
      title: '任务编号',
      dataIndex: 'taskNo',
      key: 'taskNo',
      render: (t: string, r: any) => (
        <Space>
          <SwapOutlined style={{ color: '#1890FF' }} />
          <a onClick={() => navigate(`/sharing/handover/${r.id}`)}>{t}</a>
        </Space>
      ),
    },
    { title: '交接原因', dataIndex: 'reason', key: 'reason', render: (t: string) => <Tag color={t === '离职' ? 'red' : t === '调岗' ? 'orange' : 'blue'}>{t}</Tag> },
    { title: '交接人', dataIndex: 'fromUser', key: 'fromUser' },
    { title: '接收人', dataIndex: 'toUser', key: 'toUser', render: (t: string) => t || <Tag color="orange">未指定</Tag> },
    { title: '资产数', key: 'assetCount', render: (_: unknown, r: any) => getAssetCount(r) },
    { title: '截止日期', dataIndex: 'deadline', key: 'deadline' },
    {
      title: '优先级',
      dataIndex: 'priority',
      key: 'priority',
      render: (p: string) => {
        const map: Record<string, string> = { high: 'red', medium: 'orange', low: 'blue' };
        return <Tag color={map[p]}>{p === 'high' ? '高' : p === 'medium' ? '中' : '低'}</Tag>;
      },
    },
    {
      title: '操作',
      key: 'action',
      render: (_: unknown, r: any) => <Button type="link" size="small" onClick={() => navigate(`/sharing/handover/${r.id}`)}>查看详情</Button>,
    },
  ];

  const pendingTasks = allTasks.filter(t => t.status === 'pending');
  const inProgressTasks = allTasks.filter(t => t.status === 'in_progress');
  const completedTasks = allTasks.filter(t => t.status === 'completed');
  const overdueTasks = allTasks.filter(t => t.status === 'overdue');

  return (
    <div>
      <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
        <Col><Title level={4}>交接任务看板</Title></Col>
        <Col><Button type="primary" icon={<PlusOutlined />}>发起交接</Button></Col>
      </Row>

      <Card>
        <Tabs
          items={[
            {
              key: 'pending',
              label: <Badge count={pendingTasks.length} offset={[10, 0]} size="small"><Space><ClockCircleOutlined />待开始</Space></Badge>,
              children: <Table columns={columns} dataSource={pendingTasks} rowKey="id" pagination={false} />,
            },
            {
              key: 'in_progress',
              label: <Badge count={inProgressTasks.length} offset={[10, 0]} size="small" color="blue"><Space><ClockCircleOutlined />进行中</Space></Badge>,
              children: <Table columns={columns} dataSource={inProgressTasks} rowKey="id" pagination={false} />,
            },
            {
              key: 'completed',
              label: <Badge count={completedTasks.length} offset={[10, 0]} size="small" color="green"><Space><CheckCircleOutlined />已完成</Space></Badge>,
              children: <Table columns={columns} dataSource={completedTasks} rowKey="id" pagination={false} />,
            },
            {
              key: 'overdue',
              label: <Badge count={overdueTasks.length} offset={[10, 0]} size="small" color="red"><Space><ExclamationCircleOutlined />已逾期</Space></Badge>,
              children: <Table columns={columns} dataSource={overdueTasks} rowKey="id" pagination={false} />,
            },
          ]}
        />
      </Card>
    </div>
  );
};

export default HandoverTaskBoard;
