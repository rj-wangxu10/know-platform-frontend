import React, { useState } from 'react';
import { Card, Tabs, Table, Button, Space, Tag, Typography, Row, Col, Descriptions, Tree, Upload, message, Input, Select, Checkbox, InputNumber, Radio, Modal, Empty } from 'antd';
import { UploadOutlined, PlusOutlined, DeleteOutlined, EditOutlined, SearchOutlined, FileTextOutlined, ExperimentOutlined, SafetyOutlined, UserOutlined, TeamOutlined, ApartmentOutlined, RobotOutlined, NodeIndexOutlined, ThunderboltOutlined, EyeOutlined, DownloadOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { knowledgeBases, documents, categories, chunkTemplates, users, userGroups, organizations, aiUsers, graphEntities, graphRelations, graphBuildTasks } from '../../mock';

const { Title, Text, Paragraph } = Typography;

const KnowledgeBaseDetail: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const kb = knowledgeBases.find(k => k.id === id) || knowledgeBases[0];
  const kbDocuments = documents.filter(d => d.kbId === kb.id);

  // Document-level permission state
  const [docPermModalOpen, setDocPermModalOpen] = useState(false);
  const [editingDoc, setEditingDoc] = useState<any>(null);
  const [docPermMode, setDocPermMode] = useState<'inherit' | 'custom'>('inherit');
  const [docVisibility, setDocVisibility] = useState<'inherit' | 'public' | 'controlled' | 'private'>('inherit');
  const [docAuthorizedList, setDocAuthorizedList] = useState<any[]>([]);
  const [docPermAddModalOpen, setDocPermAddModalOpen] = useState(false);
  const [docPermAddType, setDocPermAddType] = useState<'user' | 'group' | 'org' | 'ai'>('user');
  const [docSelectedRowKeys, setDocSelectedRowKeys] = useState<React.Key[]>([]);
  const [docRowPermissions, setDocRowPermissions] = useState<Record<string, string[]>>({});
  // Store per-document permissions: { [docId]: { visibility, authorizedList } }
  const [docPermConfigs, setDocPermConfigs] = useState<Record<string, { visibility: string; authorizedList: any[] }>>({});

  const docPermOptions = [
    { label: '查看', value: '查看' },
    { label: '编辑', value: '编辑' },
    { label: '下载', value: '下载' },
    { label: '检索', value: '检索' },
  ];

  const openDocPermModal = (doc: any) => {
    setEditingDoc(doc);
    const existing = docPermConfigs[doc.id];
    if (existing) {
      setDocPermMode('custom');
      setDocVisibility(existing.visibility as any);
      setDocAuthorizedList(existing.authorizedList);
    } else {
      setDocPermMode('inherit');
      setDocVisibility('inherit');
      setDocAuthorizedList([]);
    }
    setDocPermModalOpen(true);
  };

  const saveDocPerm = () => {
    if (docPermMode === 'inherit') {
      const newConfigs = { ...docPermConfigs };
      delete newConfigs[editingDoc.id];
      setDocPermConfigs(newConfigs);
      message.success('文档权限已重置为继承知识库权限');
    } else {
      setDocPermConfigs({
        ...docPermConfigs,
        [editingDoc.id]: { visibility: docVisibility, authorizedList: docAuthorizedList },
      });
      message.success('文档权限已保存');
    }
    setDocPermModalOpen(false);
  };

  const openDocPermAddModal = (type: 'user' | 'group' | 'org' | 'ai') => {
    setDocPermAddType(type);
    setDocSelectedRowKeys([]);
    setDocRowPermissions({});
    setDocPermAddModalOpen(true);
  };

  const docPermAddTitle = {
    user: '添加授权用户',
    group: '添加授权用户组',
    org: '添加授权组织',
    ai: '添加授权AI使用者',
  }[docPermAddType];

  const docPermAddDataSource = (() => {
    switch (docPermAddType) {
      case 'user':
        return users.map(u => ({ id: u.id, name: u.realName, desc: u.orgName, extra: u.roles.join(', ') }));
      case 'group':
        return userGroups.map(g => ({ id: g.id, name: g.name, desc: g.description, extra: `${g.memberCount}人` }));
      case 'org':
        return organizations.map(o => ({ id: o.id, name: o.name, desc: '', extra: '' }));
      case 'ai':
        return aiUsers.map(a => ({ id: a.id, name: a.name, desc: a.description, extra: a.type }));
      default:
        return [];
    }
  })();

  const docPermAddColumns = [
    { title: docPermAddType === 'user' ? '姓名' : '名称', dataIndex: 'name', key: 'name' },
    { title: docPermAddType === 'org' ? '路径' : '描述', dataIndex: 'desc', key: 'desc' },
    ...(docPermAddType !== 'org' ? [{ title: docPermAddType === 'user' ? '角色' : docPermAddType === 'ai' ? '类型' : '成员数', dataIndex: 'extra', key: 'extra' }] : []),
    {
      title: '授权权限',
      key: 'permission',
      width: 260,
      render: (_: unknown, record: any) => {
        const isSelected = docSelectedRowKeys.includes(record.id);
        const isAlreadyAuthorized = docAuthorizedList.some(a => a.id === record.id);
        const options = docPermAddType === 'ai'
          ? docPermOptions.filter(p => p.value === '检索' || p.value === '查看')
          : docPermOptions;
        return (
          <Checkbox.Group
            value={docRowPermissions[record.id] || []}
            disabled={!isSelected || isAlreadyAuthorized}
            onChange={(checkedValues) => {
              setDocRowPermissions(prev => ({ ...prev, [record.id]: checkedValues as string[] }));
            }}
            options={options}
          />
        );
      },
    },
  ];

  const handleDocPermAddConfirm = () => {
    const typeLabelMap: Record<string, string> = { user: '👤 用户', group: '👥 用户组', org: '🏢 组织', ai: '🤖 AI' };
    const newItems = docSelectedRowKeys.map(key => {
      const item = docPermAddDataSource.find(d => d.id === key)!;
      return {
        key: `${Date.now()}-${key}`,
        id: item.id,
        subject: item.name,
        type: docPermAddType,
        typeLabel: typeLabelMap[docPermAddType],
        permission: docRowPermissions[key as string] || [],
      };
    });
    setDocAuthorizedList([...docAuthorizedList, ...newItems]);
    message.success(`已添加 ${newItems.length} 个授权主体`);
    setDocPermAddModalOpen(false);
    setDocSelectedRowKeys([]);
    setDocRowPermissions({});
  };

  const handleRemoveDocAuthorized = (key: string) => {
    setDocAuthorizedList(docAuthorizedList.filter(a => a.key !== key));
  };

  const docColumns = [
    {
      title: '序号',
      key: 'index',
      width: 60,
      render: (_: unknown, __: unknown, index: number) => index + 1,
    },
    {
      title: '文档名',
      dataIndex: 'name',
      key: 'name',
      render: (text: string) => <Space><FileTextOutlined style={{ color: '#1890FF' }} />{text}</Space>,
    },
    { title: '分类', dataIndex: 'category', key: 'category' },
    { title: '大小', dataIndex: 'size', key: 'size', render: (s: number) => `${(s / 1024 / 1024).toFixed(2)} MB` },
    { title: '分块数', dataIndex: 'chunkCount', key: 'chunkCount' },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (s: string, record: any) => {
        const map: Record<string, { color: string; text: string }> = {
          ready: { color: 'green', text: '✅ 已就绪' },
          parsing: { color: 'blue', text: '🔄 解析中' },
          pending: { color: 'orange', text: '⏳ 等待中' },
          error: { color: 'red', text: '❌ 失败' },
        };
        const item = map[s] || map.ready;
        return <Tag color={item.color}>{item.text} {record.progress ? `${record.progress}%` : ''}</Tag>;
      },
    },
    { title: '上传者', dataIndex: 'uploader', key: 'uploader' },
    { title: '上传时间', dataIndex: 'uploadedAt', key: 'uploadedAt' },
    {
      title: '文档权限',
      key: 'docPermission',
      width: 120,
      render: (_: unknown, record: any) => {
        const config = docPermConfigs[record.id];
        if (!config) {
          return <Tag color="default">继承知识库</Tag>;
        }
        const visMap: Record<string, { color: string; text: string }> = {
          public: { color: 'green', text: '公开' },
          controlled: { color: 'blue', text: '受控' },
          private: { color: 'red', text: '私有' },
          inherit: { color: 'default', text: '继承' },
        };
        const item = visMap[config.visibility] || visMap.inherit;
        return <Tag color={item.color}>{item.text}</Tag>;
      },
    },
    {
      title: '操作',
      key: 'action',
      render: (_: unknown, record: any) => (
        <Space>
          <Button type="link" size="small" onClick={() => navigate(`/knowledge/chunk-preview/${record.id}`)}>分块预览</Button>
          <Button type="link" size="small" icon={<SafetyOutlined />} onClick={() => openDocPermModal(record)}>权限</Button>
          {record.canEdit && <Button type="link" size="small" icon={<EditOutlined />}>编辑</Button>}
          {record.canDelete && <Button type="link" size="small" danger icon={<DeleteOutlined />}>删除</Button>}
          {record.canDownload && <Button type="link" size="small">下载</Button>}
        </Space>
      ),
    },
  ];

  const categoryTree = categories[0].children || [];

  return (
    <div>
      {/* KB Header */}
      <Card style={{ marginBottom: 16 }}>
        <Row align="middle" justify="space-between">
          <Col>
            <Space>
              <span style={{ fontSize: 36 }}>{kb.icon}</span>
              <div>
                <Title level={4} style={{ margin: 0 }}>{kb.name}</Title>
                <Text type="secondary">
                  创建者: {kb.creator} | 文档数: {kb.docCount} | 分块数: {kb.chunkCount} | 更新: {kb.updatedAt}
                </Text>
                <br />
                <Text type="secondary">{kb.description}</Text>
              </div>
            </Space>
          </Col>
          <Col>
            <Button type="primary" icon={<UploadOutlined />} onClick={() => navigate(`/knowledge/upload/${kb.id}`)}>上传文档</Button>
          </Col>
        </Row>
      </Card>

      <Card>
        <Tabs
          items={[
            {
              key: 'documents',
              label: '文档管理',
              children: (
                <div>
                  <Row gutter={16} style={{ marginBottom: 16 }}>
                    <Col span={6}>
                      <Input placeholder="搜索文档名" prefix={<SearchOutlined />} allowClear />
                    </Col>
                    <Col span={6}>
                      <Select placeholder="选择分类" style={{ width: '100%' }} allowClear>
                        <Select.Option value="React">React</Select.Option>
                        <Select.Option value="Vue">Vue</Select.Option>
                      </Select>
                    </Col>
                    <Col span={6}>
                      <Select placeholder="选择状态" style={{ width: '100%' }} allowClear>
                        <Select.Option value="ready">已就绪</Select.Option>
                        <Select.Option value="parsing">解析中</Select.Option>
                      </Select>
                    </Col>
                  </Row>
                  <Table columns={docColumns} dataSource={kbDocuments} rowKey="id" pagination={{ pageSize: 10, showTotal: (t) => `共 ${t} 条` }} />
                </div>
              ),
            },
            {
              key: 'categories',
              label: '分类',
              children: (
                <Row gutter={16}>
                  <Col span={10}>
                    <Card title="分类管理" size="small" extra={<Button size="small" icon={<PlusOutlined />}>新建分类</Button>}>
                      <Tree
                        treeData={categoryTree.map(cat => ({
                          title: cat.name,
                          key: cat.id,
                          children: cat.children?.map(sub => ({
                            title: sub.name,
                            key: sub.id,
                            children: sub.children?.map(grand => ({ title: grand.name, key: grand.id })),
                          })),
                        }))}
                        defaultExpandAll
                      />
                    </Card>
                  </Col>
                  <Col span={14}>
                    <Card title="分类详情: 前端技术" size="small" extra={<Space><Button size="small" icon={<EditOutlined />}>编辑</Button><Button size="small" icon={<PlusOutlined />}>添加子分类</Button></Space>}>
                      <Descriptions column={1} size="small">
                        <Descriptions.Item label="分类名称">前端技术</Descriptions.Item>
                        <Descriptions.Item label="分类路径">研发文档 / 前端技术</Descriptions.Item>
                        <Descriptions.Item label="关联知识库">3个</Descriptions.Item>
                        <Descriptions.Item label="文档数量">156篇</Descriptions.Item>
                        <Descriptions.Item label="权限继承策略">继承父分类权限</Descriptions.Item>
                      </Descriptions>
                    </Card>
                  </Col>
                </Row>
              ),
            },
            {
              key: 'templates',
              label: '切块模板',
              children: (
                <div>
                  <Space style={{ marginBottom: 16 }}>
                    <Button icon={<PlusOutlined />}>新建自定义模板</Button>
                    <Button>从预设克隆</Button>
                  </Space>
                  <Table
                    size="small"
                    dataSource={chunkTemplates}
                    rowKey="id"
                    columns={[
                      { title: '模板名称', dataIndex: 'name', key: 'name', render: (t: string, r: any) => <Space><span>{r.icon}</span><Text strong>{t}</Text></Space> },
                      { title: '类型', dataIndex: 'type', key: 'type', render: (t: string) => <Tag color={t === 'preset' ? 'blue' : 'green'}>{t === 'preset' ? '系统预设' : '自定义'}</Tag> },
                      { title: '基于预设', dataIndex: 'basedOn', key: 'basedOn' },
                      { title: '适用格式', dataIndex: 'applicableFormats', key: 'applicableFormats', render: (f: string[]) => f.join(', ') },
                      { title: '使用次数', dataIndex: 'usageCount', key: 'usageCount' },
                      { title: '操作', key: 'action', render: (_: unknown, r: any) => r.type === 'custom' ? <Space><Button type="link" size="small">编辑</Button><Button type="link" size="small" danger>删除</Button></Space> : <Space><Button type="link" size="small">查看详情</Button><Button type="link" size="small">克隆</Button></Space> },
                    ]}
                  />
                </div>
              ),
            },
            {
              key: 'model',
              label: '模型配置',
              children: (
                <div style={{ maxWidth: 700 }}>
                  <Card title="嵌入模型 (Embedding)" size="small" style={{ marginBottom: 16 }}>
                    <Space>
                      <Tag color="green">●正常</Tag>
                      <Text>当前: {kb.embeddingModel}</Text>
                      <Button size="small">更换模型</Button>
                      <Button size="small">测试</Button>
                    </Space>
                    <br />
                    <Text type="warning" style={{ fontSize: 12 }}>⚠️ 更换嵌入模型后，已有文档需要重新向量化</Text>
                  </Card>
                  <Card title="聊天模型 (Chat LLM)" size="small" style={{ marginBottom: 16 }}>
                    <Space>
                      <Text>当前: Qwen2.5-72B-Instruct</Text>
                      <Button size="small">更换模型</Button>
                      <Button size="small">测试</Button>
                    </Space>
                    <br />
                    <Text type="secondary" style={{ fontSize: 12 }}>用途: 自动摘要、关键词提取、问题生成</Text>
                  </Card>
                  <Card title="图像理解模型 (Vision)" size="small" style={{ marginBottom: 16 }}>
                    <Space>
                      <Text>当前: Qwen2-VL-72B</Text>
                      <Button size="small">更换模型</Button>
                      <Button size="small">测试</Button>
                    </Space>
                    <br />
                    <Text type="secondary" style={{ fontSize: 12 }}>用途: 图片OCR、图表理解</Text>
                  </Card>
                  <Card title="重排序模型 (Reranker)" size="small">
                    <Space>
                      <Text>当前: BAAI/bge-reranker-v2-m3</Text>
                      <Button size="small">更换模型</Button>
                      <Button size="small">测试</Button>
                    </Space>
                    <br />
                    <Text type="secondary" style={{ fontSize: 12 }}>用途: 检索结果二次排序，提升相关性</Text>
                  </Card>
                </div>
              ),
            },
            {
              key: 'permissions',
              label: '权限',
              children: (
                <div style={{ maxWidth: 700 }}>
                  <Card title="访问权限" size="small" style={{ marginBottom: 16 }}>
                    <Radio.Group defaultValue="controlled">
                      <Radio value="public">公开</Radio>
                      <Radio value="controlled">受控</Radio>
                      <Radio value="private">私有</Radio>
                    </Radio.Group>
                  </Card>
                  <Card title="授权管理" size="small" extra={<Space><Button size="small">+ 添加用户</Button><Button size="small">+ 添加AI使用者</Button></Space>}>
                    <Table
                      size="small"
                      pagination={false}
                      dataSource={[
                        { key: '1', subject: '张三', type: '👤用户', permission: '管理员' },
                        { key: '2', subject: '研发文档组', type: '👥用户组', permission: '编辑' },
                        { key: '3', subject: 'Code-Review', type: '🤖Agent', permission: '检索' },
                      ]}
                      columns={[
                        { title: '主体', dataIndex: 'subject', key: 'subject' },
                        { title: '类型', dataIndex: 'type', key: 'type' },
                        { title: '权限', dataIndex: 'permission', key: 'permission', render: (p: string) => <Tag color="blue">{p}</Tag> },
                        { title: '操作', key: 'action', render: () => <Button type="link" size="small" danger>移除</Button> },
                      ]}
                    />
                  </Card>
                </div>
              ),
            },
            {
              key: 'graph',
              label: '知识图谱',
              children: (
                <div>
                  <Row gutter={16} style={{ marginBottom: 16 }}>
                    <Col span={6}>
                      <Card size="small">
                        <Descriptions column={1} size="small">
                          <Descriptions.Item label="实体数">
                            <Text strong style={{ color: '#1890FF' }}>{graphEntities.length}</Text>
                          </Descriptions.Item>
                        </Descriptions>
                      </Card>
                    </Col>
                    <Col span={6}>
                      <Card size="small">
                        <Descriptions column={1} size="small">
                          <Descriptions.Item label="关系数">
                            <Text strong style={{ color: '#722ED1' }}>{graphRelations.length}</Text>
                          </Descriptions.Item>
                        </Descriptions>
                      </Card>
                    </Col>
                    <Col span={6}>
                      <Card size="small">
                        <Descriptions column={1} size="small">
                          <Descriptions.Item label="构建状态">
                            <Tag color="green">已构建</Tag>
                          </Descriptions.Item>
                        </Descriptions>
                      </Card>
                    </Col>
                    <Col span={6} style={{ textAlign: 'right' }}>
                      <Space>
                        <Button type="primary" icon={<ThunderboltOutlined />}>重新构建</Button>
                        <Button icon={<DownloadOutlined />}>导出</Button>
                      </Space>
                    </Col>
                  </Row>

                  <Card size="small" title={<Space><NodeIndexOutlined />实体概览</Space>} style={{ marginBottom: 16 }}>
                    <Table
                      size="small"
                      columns={[
                        { title: '实体名称', dataIndex: 'name', key: 'name', render: (t: string) => <Text strong>{t}</Text> },
                        { title: '类型', dataIndex: 'typeLabel', key: 'typeLabel', render: (t: string) => <Tag>{t}</Tag> },
                        { title: '提及次数', dataIndex: 'mentionCount', key: 'mentionCount' },
                        { title: '关系数', dataIndex: 'relations', key: 'relations' },
                        { title: '置信度', dataIndex: 'confidence', key: 'confidence', render: (c: number) => `${Math.round(c * 100)}%` },
                      ]}
                      dataSource={graphEntities.slice(0, 8)}
                      rowKey="id"
                      pagination={false}
                    />
                  </Card>

                  <Card size="small" title={<Space><ApartmentOutlined />关系概览</Space>}>
                    <Table
                      size="small"
                      columns={[
                        { title: '源实体', dataIndex: 'sourceEntity', key: 'sourceEntity' },
                        { title: '关系', dataIndex: 'relation', key: 'relation', render: (t: string) => <Tag color="blue">{t}</Tag> },
                        { title: '目标实体', dataIndex: 'targetEntity', key: 'targetEntity' },
                        { title: '置信度', dataIndex: 'confidence', key: 'confidence', render: (c: number) => `${Math.round(c * 100)}%` },
                        { title: '来源文档', dataIndex: 'docName', key: 'docName', render: (t: string) => <Text type="secondary" style={{ fontSize: 12 }}>{t}</Text> },
                      ]}
                      dataSource={graphRelations.slice(0, 8)}
                      rowKey="id"
                      pagination={false}
                    />
                  </Card>

                  <div style={{ marginTop: 16, textAlign: 'center' }}>
                    <Button type="link" size="large" icon={<EyeOutlined />} onClick={() => navigate('/knowledge/graph')}>
                      查看完整知识图谱 →
                    </Button>
                  </div>
                </div>
              ),
            },
            {
              key: 'advanced',
              label: '高级设置',
              children: (
                <div style={{ maxWidth: 600 }}>
                  <Card title="高级配置" size="small">
                    <Descriptions column={1}>
                      <Descriptions.Item label="向量索引类型">HNSW</Descriptions.Item>
                      <Descriptions.Item label="向量维度">1024</Descriptions.Item>
                      <Descriptions.Item label="存储用量">1.2 GB</Descriptions.Item>
                      <Descriptions.Item label="创建时间">{kb.createdAt}</Descriptions.Item>
                      <Descriptions.Item label="知识库ID">{kb.id}</Descriptions.Item>
                    </Descriptions>
                  </Card>
                </div>
              ),
            },
          ]}
        />
      </Card>

      {/* Document-level Permission Modal */}
      <Modal
        title={`文档权限设置 - ${editingDoc?.name || ''}`}
        open={docPermModalOpen}
        onCancel={() => setDocPermModalOpen(false)}
        onOk={saveDocPerm}
        okText="保存"
        cancelText="取消"
        width={680}
        destroyOnClose
      >
        {editingDoc && (
          <div>
            {/* Document info */}
            <div style={{ marginBottom: 16, padding: 12, background: '#FAFAFA', borderRadius: 6 }}>
              <Space>
                <FileTextOutlined style={{ color: '#1890FF' }} />
                <Text strong>{editingDoc.name}</Text>
                <Tag>{editingDoc.size ? `${(editingDoc.size / 1024 / 1024).toFixed(2)} MB` : ''}</Tag>
                <Text type="secondary">{editingDoc.chunkCount || 0} 分块</Text>
              </Space>
            </div>

            {/* Permission mode */}
            <div style={{ marginBottom: 16 }}>
              <Text strong>权限模式</Text>
              <div style={{ marginTop: 8 }}>
                <Radio.Group
                  value={docPermMode}
                  onChange={(e) => setDocPermMode(e.target.value)}
                >
                  <Space direction="vertical">
                    <Radio value="inherit">
                      继承知识库权限
                      <Text type="secondary" style={{ fontSize: 12, marginLeft: 8 }}>
                        （使用知识库级别的授权设置）
                      </Text>
                    </Radio>
                    <Radio value="custom">
                      自定义文档权限
                      <Text type="secondary" style={{ fontSize: 12, marginLeft: 8 }}>
                        （覆盖知识库权限，仅对此文档生效）
                      </Text>
                    </Radio>
                  </Space>
                </Radio.Group>
              </div>
            </div>

            {docPermMode === 'custom' && (
              <>
                {/* Visibility */}
                <div style={{ marginBottom: 16 }}>
                  <Text strong>可见范围</Text>
                  <div style={{ marginTop: 8 }}>
                    <Radio.Group
                      value={docVisibility}
                      onChange={(e) => setDocVisibility(e.target.value)}
                    >
                      <Space>
                        <Radio value="public">公开</Radio>
                        <Radio value="controlled">受控</Radio>
                        <Radio value="private">私有</Radio>
                      </Space>
                    </Radio.Group>
                  </div>
                  <div style={{ marginTop: 8, padding: 8, background: '#fff', border: '1px solid #e8e8e8', borderRadius: 4 }}>
                    <Space direction="vertical" size={4}>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        <Tag color="green">公开</Tag> 知识库内所有成员均可查看此文档
                      </Text>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        <Tag color="blue">受控</Tag> 仅授权主体可查看此文档
                      </Text>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        <Tag color="red">私有</Tag> 仅文档上传者和知识库管理员可查看
                      </Text>
                    </Space>
                  </div>
                </div>

                {/* Authorized subjects */}
                {docVisibility === 'controlled' && (
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                      <Text strong>授权主体</Text>
                      <Space>
                        <Button size="small" icon={<UserOutlined />} onClick={() => openDocPermAddModal('user')}>添加用户</Button>
                        <Button size="small" icon={<TeamOutlined />} onClick={() => openDocPermAddModal('group')}>添加用户组</Button>
                        <Button size="small" icon={<ApartmentOutlined />} onClick={() => openDocPermAddModal('org')}>添加组织</Button>
                        <Button size="small" icon={<RobotOutlined />} onClick={() => openDocPermAddModal('ai')}>添加AI</Button>
                      </Space>
                    </div>
                    <Table
                      size="small"
                      dataSource={docAuthorizedList}
                      rowKey="key"
                      pagination={false}
                      locale={{ emptyText: <Empty description="暂无授权主体" /> }}
                      columns={[
                        { title: '主体', dataIndex: 'subject', key: 'subject', render: (s: string, r: any) => <Space>{r.typeLabel} {s}</Space> },
                        {
                          title: '权限',
                          dataIndex: 'permission',
                          key: 'permission',
                          render: (perms: string[]) => (
                            <Space wrap>
                              {perms && perms.map(p => <Tag key={p} color="blue">{p}</Tag>)}
                            </Space>
                          ),
                        },
                        {
                          title: '操作',
                          key: 'action',
                          width: 80,
                          render: (_: unknown, record: any) => (
                            <Button type="link" size="small" danger onClick={() => handleRemoveDocAuthorized(record.key)}>移除</Button>
                          ),
                        },
                      ]}
                    />
                  </div>
                )}

                {/* Priority info */}
                <div style={{ marginTop: 16, padding: 10, background: '#E6F7FF', border: '1px solid #91D5FF', borderRadius: 4 }}>
                  <Space>
                    <SafetyOutlined style={{ color: '#1890FF' }} />
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      文档级权限优先级高于知识库级权限。设置后，此文档的访问将独立于知识库权限进行控制。
                    </Text>
                  </Space>
                </div>
              </>
            )}
          </div>
        )}
      </Modal>

      {/* Document Permission Add Modal */}
      <Modal
        title={docPermAddTitle}
        open={docPermAddModalOpen}
        onCancel={() => setDocPermAddModalOpen(false)}
        onOk={handleDocPermAddConfirm}
        okText="确认添加"
        cancelText="取消"
        width={720}
        destroyOnClose
      >
        <Table
          size="small"
          dataSource={docPermAddDataSource}
          rowKey="id"
          pagination={{ pageSize: 5 }}
          columns={[
            {
              title: '选择',
              key: 'select',
              width: 60,
              render: (_: unknown, record: any) => {
                const isAlreadyAuthorized = docAuthorizedList.some(a => a.id === record.id);
                return (
                  <Checkbox
                    checked={docSelectedRowKeys.includes(record.id)}
                    disabled={isAlreadyAuthorized}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setDocSelectedRowKeys([...docSelectedRowKeys, record.id]);
                      } else {
                        setDocSelectedRowKeys(docSelectedRowKeys.filter(k => k !== record.id));
                      }
                    }}
                  />
                );
              },
            },
            ...docPermAddColumns,
          ]}
        />
        <div style={{ marginTop: 8 }}>
          <Text type="secondary" style={{ fontSize: 12 }}>
            勾选主体后，在"授权权限"列勾选对应的权限。已授权的主体不可重复添加。
          </Text>
        </div>
      </Modal>
    </div>
  );
};

export default KnowledgeBaseDetail;
