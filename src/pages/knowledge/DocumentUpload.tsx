import React, { useState } from 'react';
import { Card, Upload, Button, Form, Select, Input, TreeSelect, Row, Col, Typography, Space, Tag, Table, Progress, message, Divider, Slider, InputNumber, Radio, Checkbox, Modal } from 'antd';
import { InboxOutlined, FileTextOutlined, CheckCircleOutlined, CloseCircleOutlined, SettingOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { knowledgeBases, categories, chunkTemplates } from '../../mock';

const { Title, Text } = Typography;
const { Dragger } = Upload;

const DocumentUpload: React.FC = () => {
  const { kbId } = useParams();
  const navigate = useNavigate();
  const kb = knowledgeBases.find(k => k.id === kbId) || knowledgeBases[0];
  const [fileList, setFileList] = useState<any[]>([
    { uid: '1', name: 'React最佳实践指南.pdf', size: '2.3 MB', status: 'done', percent: 100 },
    { uid: '2', name: '前端性能优化方案.docx', size: '1.8 MB', status: 'uploading', percent: 65 },
    { uid: '3', name: '组件设计规范.pdf', size: '3.1 MB', status: 'error', percent: 0 },
  ]);

  // Per-document chunk config state
  const [chunkModalOpen, setChunkModalOpen] = useState(false);
  const [editingFileUid, setEditingFileUid] = useState<string>('');
  // Store per-document overrides: { [uid]: { template, chunkSize, overlap, delimiter, layoutEngine, ... } }
  const [docChunkConfigs, setDocChunkConfigs] = useState<Record<string, any>>({});
  // Current editing config (local copy in modal)
  const [editingConfig, setEditingConfig] = useState<any>({
    useDefault: true,
    template: 'ct001',
    chunkSize: 512,
    overlap: 50,
    delimiter: ['\\n'],
    layoutEngine: 'DeepDOC',
    cleanText: true,
    removeUrls: false,
    autoKeywords: true,
    autoQuestions: false,
  });

  const treeData = (categories[0].children || []).map(cat => ({
    title: cat.name,
    value: cat.id,
    children: cat.children?.map(sub => ({
      title: sub.name,
      value: sub.id,
    })),
  }));

  // Open per-doc chunk config modal
  const openChunkModal = (uid: string) => {
    setEditingFileUid(uid);
    const existing = docChunkConfigs[uid];
    if (existing) {
      setEditingConfig(existing);
    } else {
      setEditingConfig({
        useDefault: true,
        template: 'ct001',
        chunkSize: 512,
        overlap: 50,
        delimiter: ['\\n'],
        layoutEngine: 'DeepDOC',
        cleanText: true,
        removeUrls: false,
        autoKeywords: true,
        autoQuestions: false,
      });
    }
    setChunkModalOpen(true);
  };

  // Save per-doc config
  const saveDocConfig = () => {
    setDocChunkConfigs(prev => ({ ...prev, [editingFileUid]: editingConfig }));
    setChunkModalOpen(false);
    message.success('文档切块策略已保存');
  };

  const uploadColumns = [
    { title: '文件名', dataIndex: 'name', key: 'name', render: (t: string) => <Space><FileTextOutlined style={{ color: '#1890FF' }} />{t}</Space> },
    { title: '大小', dataIndex: 'size', key: 'size' },
    {
      title: '进度',
      dataIndex: 'percent',
      key: 'percent',
      render: (p: number, r: any) => r.status === 'error' ? <Tag color="red">上传失败</Tag> : <Progress percent={p} size="small" status={r.status === 'done' ? 'success' : 'active'} />,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (s: string) => {
        const map: Record<string, { icon: React.ReactNode; color: string; text: string }> = {
          done: { icon: <CheckCircleOutlined />, color: '#52c41a', text: '上传完成' },
          uploading: { icon: <Progress percent={65} size="small" />, color: '#1890ff', text: '上传中' },
          error: { icon: <CloseCircleOutlined />, color: '#ff4d4f', text: '失败' },
        };
        const item = map[s] || map.done;
        return <Tag color={item.color}>{item.text}</Tag>;
      },
    },
    {
      title: '切块策略',
      key: 'chunkConfig',
      width: 140,
      render: (_: unknown, r: any) => {
        const cfg = docChunkConfigs[r.uid];
        const hasOverride = cfg && !cfg.useDefault;
        return (
          <Space>
            <Tag color={hasOverride ? 'orange' : 'default'}>
              {hasOverride ? '自定义' : '默认'}
            </Tag>
            <Button
              type="link"
              size="small"
              icon={<SettingOutlined />}
              onClick={() => openChunkModal(r.uid)}
            >
              配置
            </Button>
          </Space>
        );
      },
    },
    { title: '操作', key: 'action', render: (_: unknown, r: any) => <Button type="link" size="small" danger>移除</Button> },
  ];

  return (
    <div>
      <Card style={{ marginBottom: 16 }}>
        <Space>
          <span style={{ fontSize: 24 }}>{kb.icon}</span>
          <div>
            <Title level={5} style={{ margin: 0 }}>上传文档到: {kb.name}</Title>
            <Text type="secondary">嵌入模型: {kb.embeddingModel} | 索引方法: 高质量</Text>
          </div>
        </Space>
      </Card>

      <Row gutter={16}>
        <Col span={16}>
          <Card title="文件上传" style={{ marginBottom: 16 }}>
            <Dragger
              multiple
              fileList={fileList}
              onChange={({ fileList }) => setFileList(fileList)}
              beforeUpload={() => false}
            >
              <p className="ant-upload-drag-icon"><InboxOutlined /></p>
              <p className="ant-upload-text">点击或拖拽文件到此区域上传</p>
              <p className="ant-upload-hint">
                支持单次或批量上传。支持格式: PDF, DOCX, XLSX, PPT, TXT, MD, PNG, JPG, MP4
              </p>
            </Dragger>
            <Divider />
            <Table
              size="small"
              columns={uploadColumns}
              dataSource={fileList}
              rowKey="uid"
              pagination={false}
            />
          </Card>
        </Col>

        <Col span={8}>
          <Card title="文档信息">
            <Form layout="vertical">
              <Form.Item label="文档分类" name="category">
                <TreeSelect treeData={treeData} placeholder="选择分类" treeDefaultExpandAll />
              </Form.Item>
              <Form.Item label="文档标签" name="tags">
                <Select mode="tags" placeholder="输入标签" />
              </Form.Item>
              <Form.Item label="文档描述" name="description">
                <Input.TextArea rows={3} placeholder="文档描述..." />
              </Form.Item>
            </Form>
          </Card>

          <Card title="知识库默认切块策略" size="small" style={{ marginTop: 16 }}>
            <div style={{ fontSize: 12, color: '#888', lineHeight: 1.8 }}>
              <div><Text type="secondary">切块模板:</Text> 通用文档模板</div>
              <div><Text type="secondary">分块Token:</Text> 512</div>
              <div><Text type="secondary">重叠:</Text> 50</div>
              <div><Text type="secondary">布局引擎:</Text> DeepDOC</div>
              <div><Text type="secondary">预处理:</Text> 清理空格 ✓</div>
            </div>
            <Divider style={{ margin: '8px 0' }} />
            <Text type="secondary" style={{ fontSize: 12 }}>
              上方文件列表中可点击「配置」为单个文档自定义切块策略，未配置的文档将使用此默认值。
            </Text>
          </Card>
        </Col>
      </Row>

      <div style={{ textAlign: 'right', marginTop: 16 }}>
        <Space>
          <Button onClick={() => navigate(`/knowledge/detail/${kb.id}`)}>取消</Button>
          <Button type="primary" onClick={() => { message.success('文档上传成功，开始解析...'); navigate(`/knowledge/detail/${kb.id}`); }}>
            开始上传并解析
          </Button>
        </Space>
      </div>

      {/* Per-document chunk config modal */}
      <Modal
        title="文档切块策略"
        open={chunkModalOpen}
        onCancel={() => setChunkModalOpen(false)}
        onOk={saveDocConfig}
        width={600}
      >
        <Radio.Group
          value={editingConfig.useDefault ? 'default' : 'custom'}
          onChange={(e) => setEditingConfig({ ...editingConfig, useDefault: e.target.value === 'default' })}
          style={{ marginBottom: 16 }}
        >
          <Radio value="default">使用知识库默认策略</Radio>
          <Radio value="custom">自定义此文档的切块策略</Radio>
        </Radio.Group>

        {!editingConfig.useDefault && (
          <Form layout="vertical">
            <Form.Item label="切块模板">
              <Select
                value={editingConfig.template}
                onChange={(v) => setEditingConfig({ ...editingConfig, template: v })}
              >
                {chunkTemplates.map(t => (
                  <Select.Option key={t.id} value={t.id}>{t.icon} {t.name}</Select.Option>
                ))}
              </Select>
            </Form.Item>
            <Form.Item label="分块Token数">
              <Row>
                <Col span={16}>
                  <Slider
                    min={128} max={2048}
                    value={editingConfig.chunkSize}
                    onChange={(v) => setEditingConfig({ ...editingConfig, chunkSize: v })}
                    marks={{ 128: '128', 512: '512', 1024: '1024', 2048: '2048' }}
                  />
                </Col>
                <Col span={8}>
                  <InputNumber
                    value={editingConfig.chunkSize}
                    min={128} max={2048}
                    onChange={(v) => setEditingConfig({ ...editingConfig, chunkSize: v || 512 })}
                    style={{ width: '100%' }}
                  />
                </Col>
              </Row>
            </Form.Item>
            <Form.Item label="分块重叠 (Chunk Overlap)">
              <Row>
                <Col span={16}>
                  <Slider
                    min={0} max={200}
                    value={editingConfig.overlap}
                    onChange={(v) => setEditingConfig({ ...editingConfig, overlap: v })}
                    marks={{ 0: '0', 50: '50', 100: '100', 200: '200' }}
                  />
                </Col>
                <Col span={8}>
                  <InputNumber
                    value={editingConfig.overlap}
                    min={0} max={200}
                    onChange={(v) => setEditingConfig({ ...editingConfig, overlap: v || 0 })}
                    style={{ width: '100%' }}
                  />
                </Col>
              </Row>
            </Form.Item>
            <Form.Item label="分隔符">
              <Select
                mode="tags"
                value={editingConfig.delimiter}
                onChange={(v) => setEditingConfig({ ...editingConfig, delimiter: v })}
                style={{ width: '100%' }}
              />
            </Form.Item>
            <Form.Item label="布局识别引擎">
              <Select
                value={editingConfig.layoutEngine}
                onChange={(v) => setEditingConfig({ ...editingConfig, layoutEngine: v })}
                style={{ width: 200 }}
              >
                <Select.Option value="DeepDOC">DeepDOC</Select.Option>
                <Select.Option value="Mineru">Mineru</Select.Option>
                <Select.Option value="Docling">Docling</Select.Option>
                <Select.Option value="PaddleOCR">PaddleOCR</Select.Option>
              </Select>
            </Form.Item>
            <Form.Item label="文本预处理">
              <Space direction="vertical">
                <Checkbox
                  checked={editingConfig.cleanText}
                  onChange={(e) => setEditingConfig({ ...editingConfig, cleanText: e.target.checked })}
                >
                  清理连续空格、换行符和制表符
                </Checkbox>
                <Checkbox
                  checked={editingConfig.removeUrls}
                  onChange={(e) => setEditingConfig({ ...editingConfig, removeUrls: e.target.checked })}
                >
                  移除所有 URL 和邮箱地址
                </Checkbox>
              </Space>
            </Form.Item>
            <Form.Item label="自动提取">
              <Space direction="vertical">
                <Space>
                  <Checkbox
                    checked={editingConfig.autoKeywords}
                    onChange={(e) => setEditingConfig({ ...editingConfig, autoKeywords: e.target.checked })}
                  >
                    自动关键词提取
                  </Checkbox>
                  <InputNumber placeholder="数量" defaultValue={3} min={1} max={10} />
                </Space>
                <Space>
                  <Checkbox
                    checked={editingConfig.autoQuestions}
                    onChange={(e) => setEditingConfig({ ...editingConfig, autoQuestions: e.target.checked })}
                  >
                    自动问题提取
                  </Checkbox>
                  <InputNumber placeholder="数量" defaultValue={3} min={1} max={10} />
                </Space>
              </Space>
            </Form.Item>
          </Form>
        )}
      </Modal>
    </div>
  );
};

export default DocumentUpload;
