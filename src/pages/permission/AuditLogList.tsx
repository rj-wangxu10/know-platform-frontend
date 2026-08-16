import React from 'react';
import { Card, Table, Button, Space, Tag, Input, Select, Row, Col, Typography, DatePicker } from 'antd';
import { SearchOutlined, ExportOutlined, EyeOutlined } from '@ant-design/icons';
import { auditLogs } from '../../mock';

const { Title } = Typography;
const { RangePicker } = DatePicker;

const AuditLogList: React.FC = () => {
  const columns = [
    {
      title: '时间',
      dataIndex: 'timestamp',
      key: 'timestamp',
      width: 160,
    },
    {
      title: '操作人',
      dataIndex: 'operator',
      key: 'operator',
      render: (t: string, r: any) => (
        <Space>
          <span>{r.operatorType === 'user' ? '👤' : '🤖'}</span>
          {t}
        </Space>
      ),
    },
    {
      title: '操作类型',
      dataIndex: 'action',
      key: 'action',
      render: (a: string) => <Tag color="blue">{a}</Tag>,
    },
    { title: '资源', dataIndex: 'resource', key: 'resource', width: 100 },
    { title: '详情', dataIndex: 'detail', key: 'detail', ellipsis: true },
    { title: 'IP地址', dataIndex: 'ip', key: 'ip' },
    {
      title: '结果',
      dataIndex: 'result',
      key: 'result',
      render: (r: string) => <Tag color={r === 'success' ? 'green' : 'red'}>{r === 'success' ? '✅ 成功' : '❌ 失败'}</Tag>,
    },
    {
      title: '操作',
      key: 'action_btn',
      render: () => <Button type="link" size="small" icon={<EyeOutlined />}>详情</Button>,
    },
  ];

  return (
    <div>
      <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
        <Col><Title level={4}>审计日志</Title></Col>
        <Col><Button icon={<ExportOutlined />}>导出日志</Button></Col>
      </Row>

      <Card>
        <Row gutter={16} style={{ marginBottom: 16 }}>
          <Col span={5}>
            <RangePicker style={{ width: '100%' }} />
          </Col>
          <Col span={4}>
            <Select placeholder="操作人" style={{ width: '100%' }} allowClear>
              <Select.Option value="u001">张三</Select.Option>
              <Select.Option value="u002">李四</Select.Option>
              <Select.Option value="ai001">Code-Review</Select.Option>
            </Select>
          </Col>
          <Col span={4}>
            <Select placeholder="操作类型" style={{ width: '100%' }} allowClear>
              <Select.Option value="create">创建</Select.Option>
              <Select.Option value="update">更新</Select.Option>
              <Select.Option value="delete">删除</Select.Option>
              <Select.Option value="login">登录</Select.Option>
              <Select.Option value="share">分享</Select.Option>
              <Select.Option value="permission">权限</Select.Option>
              <Select.Option value="retrieve">检索</Select.Option>
            </Select>
          </Col>
          <Col span={4}>
            <Select placeholder="模块" style={{ width: '100%' }} allowClear>
              <Select.Option value="knowledge">知识库</Select.Option>
              <Select.Option value="permission">权限管理</Select.Option>
              <Select.Option value="sharing">知识分享</Select.Option>
              <Select.Option value="model">模型管理</Select.Option>
            </Select>
          </Col>
          <Col span={4}>
            <Select placeholder="结果" style={{ width: '100%' }} allowClear>
              <Select.Option value="success">成功</Select.Option>
              <Select.Option value="fail">失败</Select.Option>
            </Select>
          </Col>
          <Col span={3}>
            <Button type="primary" icon={<SearchOutlined />} style={{ width: '100%' }}>查询</Button>
          </Col>
        </Row>
        <Table columns={columns} dataSource={auditLogs} rowKey="id" pagination={{ pageSize: 15, showTotal: (t) => `共 ${t} 条` }} />
      </Card>
    </div>
  );
};

export default AuditLogList;
