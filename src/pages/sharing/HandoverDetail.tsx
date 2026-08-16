import React from 'react';
import { Card, Row, Col, Typography, Space, Tag, Button, Table, Descriptions, Steps, Progress, Tabs, Input, Checkbox, message, Alert } from 'antd';
import { SwapOutlined, CheckCircleOutlined, CloseCircleOutlined, DownloadOutlined, FileTextOutlined, TeamOutlined, RobotOutlined, KeyOutlined } from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import { handoverTasks } from '../../mock';

const { Title, Text, Paragraph } = Typography;

const HandoverDetail: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const task = handoverTasks.find(t => t.id === id) || handoverTasks[0];

  const assetTypeIcons: Record<string, React.ReactNode> = {
    knowledgeBases: <FileTextOutlined />,
    documents: <FileTextOutlined />,
    shares: <SwapOutlined />,
    templates: <FileTextOutlined />,
    favorites: <FileTextOutlined />,
    reviews: <FileTextOutlined />,
    userGroups: <TeamOutlined />,
    aiUsers: <RobotOutlined />,
  };

  const assetTypeLabels: Record<string, string> = {
    knowledgeBases: '知识库', documents: '文档', shares: '分享', templates: '模板',
    favorites: '收藏', reviews: '审核', userGroups: '用户组', aiUsers: 'AI使用者',
  };

  // Flatten all assets from task.assets into a single array
  const flatAssets = React.useMemo(() => {
    if (!task?.assets) return [];
    const result: any[] = [];
    Object.entries(task.assets).forEach(([type, items]) => {
      (items as any[]).forEach(item => {
        result.push({ ...item, type });
      });
    });
    return result;
  }, [task]);

  const assetColumns = [
    {
      title: '资产类型',
      dataIndex: 'type',
      key: 'type',
      render: (t: string) => (
        <Space>
          {assetTypeIcons[t]}
          <Text>{assetTypeLabels[t] || t}</Text>
        </Space>
      ),
    },
    { title: '资产名称', dataIndex: 'name', key: 'name' },
    { title: '数量', dataIndex: 'count', key: 'count', render: (c: number) => c || '-' },
    {
      title: '转移方式',
      dataIndex: 'transferMethod',
      key: 'transferMethod',
      render: (m: string) => m ? <Tag color="blue">{m}</Tag> : '-',
    },
    {
      title: '目标权限',
      dataIndex: 'targetPermission',
      key: 'targetPermission',
      render: (p: string) => p ? <Tag color="green">{p}</Tag> : '-',
    },
    {
      title: '状态',
      key: 'status',
      render: () => {
        const status = task.status === 'completed' ? 'completed' : task.status === 'in_progress' ? 'transferring' : 'pending';
        const map: Record<string, { color: string; icon: React.ReactNode; text: string }> = {
          pending: { color: 'orange', icon: <CloseCircleOutlined />, text: '待交接' },
          transferring: { color: 'blue', icon: <SwapOutlined spin />, text: '交接中' },
          completed: { color: 'green', icon: <CheckCircleOutlined />, text: '已完成' },
        };
        const item = map[status] || map.pending;
        return <Tag color={item.color}>{item.icon} {item.text}</Tag>;
      },
    },
  ];

  return (
    <div>
      {/* Header */}
      <Card style={{ marginBottom: 16 }}>
        <Row align="middle" justify="space-between">
          <Col>
            <Space>
              <SwapOutlined style={{ fontSize: 24, color: '#1890FF' }} />
              <div>
                <Title level={4} style={{ margin: 0 }}>{task.taskNo}</Title>
                <Text type="secondary">交接人: {task.fromUser} → 接收人: {task.toUser || '未指定'} | 原因: {task.reason}</Text>
              </div>
            </Space>
          </Col>
          <Col>
            <Space>
              <Button icon={<DownloadOutlined />}>导出交接报告</Button>
              <Button onClick={() => navigate('/sharing/handover')}>返回看板</Button>
            </Space>
          </Col>
        </Row>
      </Card>

      {/* Progress */}
      <Card style={{ marginBottom: 16 }}>
        <Steps
          current={task.status === 'completed' ? 3 : task.status === 'in_progress' ? 1 : 0}
          items={[
            { title: '发起交接', description: task.expectedDate || task.deadline },
            { title: '资产转移', description: task.status === 'in_progress' ? '进行中...' : task.status === 'completed' ? '已完成' : '待开始' },
            { title: '确认接收', description: task.status === 'completed' ? '已确认' : '待确认' },
            { title: '交接完成', description: task.status === 'completed' ? '已完成' : '' },
          ]}
        />
        <Progress percent={task.status === 'completed' ? 100 : task.status === 'in_progress' ? 50 : 0} status={task.status === 'completed' ? 'success' : 'active'} style={{ marginTop: 16 }} />
      </Card>

      {task.status === 'in_progress' && (
        <Alert
          message="交接进行中"
          description="正在转移资产权限，请勿关闭页面。完成后接收人将收到通知。"
          type="info"
          showIcon
          style={{ marginBottom: 16 }}
        />
      )}

      {/* Asset List */}
      <Card>
        <Tabs items={[
          {
            key: 'assets',
            label: `交接资产 (${flatAssets.length})`,
            children: (
              <Table
                columns={assetColumns}
                dataSource={flatAssets}
                rowKey="id"
                pagination={false}
              />
            ),
          },
          {
            key: 'config',
            label: '交接配置',
            children: (
              <div style={{ maxWidth: 600 }}>
                <Descriptions column={1} bordered size="small">
                  <Descriptions.Item label="交接原因">{task.reason}</Descriptions.Item>
                  <Descriptions.Item label="交接人">{task.fromUser} ({task.fromOrg})</Descriptions.Item>
                  <Descriptions.Item label="接收人">{task.toUser || '未指定'} {task.toOrg ? `(${task.toOrg})` : ''}</Descriptions.Item>
                  <Descriptions.Item label="截止日期">{task.deadline}</Descriptions.Item>
                  <Descriptions.Item label="发起人">{task.initiator || '—'}</Descriptions.Item>
                  <Descriptions.Item label="交接说明">请将所有相关文档和权限移交给接收人，确保业务连续性。</Descriptions.Item>
                </Descriptions>
                <div style={{ marginTop: 16 }}>
                  <Title level={5}>交接选项</Title>
                  <Space direction="vertical">
                    <Checkbox defaultChecked>转移知识库所有权</Checkbox>
                    <Checkbox defaultChecked>转移用户组管理员权限</Checkbox>
                    <Checkbox>转移AI使用者所有权</Checkbox>
                    <Checkbox defaultChecked>保留原权限7天后自动撤销</Checkbox>
                    <Checkbox>通知所有相关成员</Checkbox>
                  </Space>
                </div>
              </div>
            ),
          },
          {
            key: 'log',
            label: '操作日志',
            children: (
              <Table
                size="small"
                pagination={false}
                dataSource={[
                  { key: '1', time: '2026-08-15 09:00', action: '发起交接', operator: task.initiator || task.fromUser, detail: `创建交接任务: ${task.taskNo}` },
                  { key: '2', time: '2026-08-15 09:05', action: '开始转移', operator: '系统', detail: '开始转移知识库权限' },
                  { key: '3', time: '2026-08-15 09:10', action: '转移完成', operator: '系统', detail: `知识库「研发过程文档库」权限已转移` },
                ]}
                columns={[
                  { title: '时间', dataIndex: 'time', key: 'time', width: 180 },
                  { title: '操作', dataIndex: 'action', key: 'action' },
                  { title: '操作人', dataIndex: 'operator', key: 'operator' },
                  { title: '详情', dataIndex: 'detail', key: 'detail' },
                ]}
              />
            ),
          },
          {
            key: 'report',
            label: '交接报告',
            children: (
              <div style={{ maxWidth: 700 }}>
                <Card title="交接报告" size="small">
                  <Descriptions column={1}>
                    <Descriptions.Item label="交接任务">{task.taskNo}</Descriptions.Item>
                    <Descriptions.Item label="交接人">{task.fromUser}</Descriptions.Item>
                    <Descriptions.Item label="接收人">{task.toUser || '未指定'}</Descriptions.Item>
                    <Descriptions.Item label="交接原因">{task.reason}</Descriptions.Item>
                    <Descriptions.Item label="资产总数">{flatAssets.length} 项</Descriptions.Item>
                    <Descriptions.Item label="交接进度">{task.status === 'completed' ? '100%' : task.status === 'in_progress' ? '50%' : '0%'}</Descriptions.Item>
                    <Descriptions.Item label="截止日期">{task.deadline}</Descriptions.Item>
                    <Descriptions.Item label="完成时间">{task.status === 'completed' ? '已完成' : '进行中'}</Descriptions.Item>
                  </Descriptions>
                  <div style={{ marginTop: 16, textAlign: 'right' }}>
                    <Button icon={<DownloadOutlined />}>下载PDF报告</Button>
                  </div>
                </Card>
              </div>
            ),
          },
        ]} />
      </Card>
    </div>
  );
};

export default HandoverDetail;
