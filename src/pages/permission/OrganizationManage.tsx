import React, { useState } from 'react';
import { Card, Row, Col, Tree, Button, Space, Typography, Descriptions, Table, Tag, Input, message } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, UserOutlined, ApartmentOutlined } from '@ant-design/icons';
import { organizations, users } from '../../mock';

const { Title, Text } = Typography;

const OrganizationManage: React.FC = () => {
  const [selectedOrg, setSelectedOrg] = useState<any>(organizations[0]);

  const treeData = organizations.map(org => ({
    title: org.name,
    key: org.id,
    children: org.children?.map(sub => ({
      title: sub.name,
      key: sub.id,
      children: sub.children?.map(grand => ({ title: grand.name, key: grand.id })),
    })),
  }));

  const orgUsers = users.filter(u => u.orgName === selectedOrg?.name);

  return (
    <div>
      <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
        <Col><Title level={4}>组织管理</Title></Col>
        <Col><Button type="primary" icon={<PlusOutlined />}>新建组织</Button></Col>
      </Row>

      <Row gutter={16}>
        <Col span={8}>
          <Card title="组织架构" size="small" extra={<Button size="small" icon={<PlusOutlined />}>添加</Button>}>
            <Tree
              treeData={treeData}
              defaultExpandAll
              onSelect={(keys, info) => {
                const findOrg = (orgs: any[]): any => {
                  for (const o of orgs) {
                    if (o.id === keys[0]) return o;
                    if (o.children) {
                      const found = findOrg(o.children);
                      if (found) return found;
                    }
                  }
                  return null;
                };
                const org = findOrg(organizations);
                if (org) setSelectedOrg(org);
              }}
            />
          </Card>
        </Col>

        <Col span={16}>
          <Card
            title={
              <Space>
                <ApartmentOutlined />
                <span>{selectedOrg?.name}</span>
              </Space>
            }
            extra={
              <Space>
                <Button size="small" icon={<EditOutlined />}>编辑</Button>
                <Button size="small" icon={<PlusOutlined />}>添加子组织</Button>
                <Button size="small" danger icon={<DeleteOutlined />}>删除</Button>
              </Space>
            }
          >
            <Descriptions column={2} bordered size="small" style={{ marginBottom: 16 }}>
              <Descriptions.Item label="组织名称">{selectedOrg?.name}</Descriptions.Item>
              <Descriptions.Item label="组织ID">{selectedOrg?.id}</Descriptions.Item>
              <Descriptions.Item label="上级组织">{selectedOrg?.parentId === null ? '无 (顶级)' : selectedOrg?.parentId}</Descriptions.Item>
              <Descriptions.Item label="负责人">{selectedOrg?.leader || '—'}</Descriptions.Item>
              <Descriptions.Item label="成员数">{selectedOrg?.memberCount || orgUsers.length}</Descriptions.Item>
              <Descriptions.Item label="创建时间">2024-01-15</Descriptions.Item>
              <Descriptions.Item label="描述">{selectedOrg?.name}的职能描述</Descriptions.Item>
            </Descriptions>

            <Title level={5}>组织成员 ({orgUsers.length})</Title>
            <Table
              size="small"
              dataSource={orgUsers}
              rowKey="id"
              pagination={false}
              columns={[
                { title: '姓名', dataIndex: 'realName', key: 'realName' },
                { title: '工号', dataIndex: 'employeeId', key: 'employeeId' },
                { title: '角色', dataIndex: 'roles', key: 'roles', render: (r: string[]) => r.map(x => <Tag key={x} color="blue">{x}</Tag>) },
                { title: '状态', dataIndex: 'status', key: 'status', render: (s: string) => <Tag color={s === 'active' ? 'green' : 'red'}>{s === 'active' ? '正常' : '禁用'}</Tag> },
              ]}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default OrganizationManage;
