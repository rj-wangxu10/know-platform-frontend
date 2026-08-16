import React, { useState } from 'react';
import { Card, Tree, Button, Space, Modal, Form, Input, Select, Typography, Popconfirm, message, Empty, Tag } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, FolderOutlined, AppstoreOutlined } from '@ant-design/icons';
import type { Category } from '../../types';
import { categories as mockCategories } from '../../mock';

const { Title, Text } = Typography;

interface CategoryNode extends Category {
  key: string;
  title: React.ReactNode;
}

const CategoryManage: React.FC = () => {
  const [categoryTree, setCategoryTree] = useState<Category[]>(mockCategories);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingNode, setEditingNode] = useState<Category | null>(null);
  const [parentOptions, setParentOptions] = useState<{ label: string; value: string; level: number }[]>([]);
  const [form] = Form.useForm();

  // Build tree data for Ant Design Tree
  const buildTreeData = (nodes: Category[]): CategoryNode[] => {
    return nodes.map(node => ({
      ...node,
      key: node.id,
      title: (
        <Space>
          <Text strong>{node.name}</Text>
          {node.kbCount !== undefined && <Tag color="blue">{node.kbCount} 知识库</Tag>}
          {node.docCount !== undefined && <Tag color="green">{node.docCount} 文档</Tag>}
          <Button type="link" size="small" icon={<PlusOutlined />} onClick={(e) => { e.stopPropagation(); handleAddChild(node); }}>添加子分类</Button>
          <Button type="link" size="small" icon={<EditOutlined />} onClick={(e) => { e.stopPropagation(); handleEdit(node); }}>编辑</Button>
          <Popconfirm title="确定删除此分类？" onConfirm={() => handleDelete(node.id)} okText="删除" cancelText="取消">
            <Button type="link" size="small" danger icon={<DeleteOutlined />} onClick={(e) => e.stopPropagation()}>删除</Button>
          </Popconfirm>
        </Space>
      ),
      children: node.children ? buildTreeData(node.children) : undefined,
    }));
  };

  // Flatten tree to get all nodes with level info for parent select
  const flattenForSelect = (nodes: Category[], level: number, excludeId?: string): { label: string; value: string; level: number }[] => {
    const result: { label: string; value: string; level: number }[] = [];
    nodes.forEach(node => {
      if (node.id === excludeId) return;
      const prefix = '　'.repeat(level);
      result.push({ label: `${prefix}${node.name}`, value: node.id, level });
      if (node.children) {
        result.push(...flattenForSelect(node.children, level + 1, excludeId));
      }
    });
    return result;
  };

  const handleAddRoot = () => {
    setEditingNode(null);
    const opts = flattenForSelect(categoryTree, 0);
    setParentOptions(opts);
    form.resetFields();
    form.setFieldsValue({ parentId: 'cat-root' });
    setModalOpen(true);
  };

  const handleAddChild = (parent: Category) => {
    setEditingNode(null);
    const opts = flattenForSelect(categoryTree, 0);
    setParentOptions(opts);
    form.resetFields();
    form.setFieldsValue({ parentId: parent.id });
    setModalOpen(true);
  };

  const handleEdit = (node: Category) => {
    setEditingNode(node);
    const opts = flattenForSelect(categoryTree, 0, node.id);
    setParentOptions(opts);
    form.resetFields();
    form.setFieldsValue({ name: node.name, parentId: node.parentId || 'cat-root' });
    setModalOpen(true);
  };

  const handleDelete = (id: string) => {
    const deleteFromTree = (nodes: Category[]): Category[] => {
      return nodes.filter(n => n.id !== id).map(n => ({
        ...n,
        children: n.children ? deleteFromTree(n.children) : undefined,
      }));
    };
    setCategoryTree(deleteFromTree(categoryTree));
    message.success('分类已删除');
  };

  const handleModalOk = async () => {
    try {
      const values = await form.validateFields();
      const { name, parentId } = values;

      if (editingNode) {
        // Edit existing node
        const updateNode = (nodes: Category[]): Category[] => {
          return nodes.map(n => {
            if (n.id === editingNode.id) {
              return { ...n, name, parentId: parentId === 'cat-root' ? null : parentId };
            }
            return { ...n, children: n.children ? updateNode(n.children) : undefined };
          });
        };
        setCategoryTree(updateNode(categoryTree));
        message.success('分类已更新');
      } else {
        // Add new node
        const newNode: Category = {
          id: `cat-${Date.now()}`,
          name,
          parentId: parentId === 'cat-root' ? null : parentId,
          kbCount: 0,
          docCount: 0,
        };

        const addToTree = (nodes: Category[]): Category[] => {
          if (parentId === 'cat-root') {
            return [...nodes, newNode];
          }
          return nodes.map(n => ({
            ...n,
            children: n.id === parentId
              ? [...(n.children || []), newNode]
              : n.children ? addToTree(n.children) : undefined,
          }));
        };
        setCategoryTree(addToTree(categoryTree));
        message.success('分类已创建');
      }
      setModalOpen(false);
    } catch {
      // validation error
    }
  };

  const treeData = buildTreeData(categoryTree);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Title level={5} style={{ margin: 0 }}>分类管理</Title>
        <Space>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAddRoot}>添加根分类</Button>
        </Space>
      </div>

      <Text type="secondary" style={{ display: 'block', marginBottom: 16 }}>
        管理知识库的分类体系，支持多级分类树。分类用于知识库归类和筛选，创建知识库时从此处选择所属分类。
      </Text>

      <Card>
        {treeData.length > 0 ? (
          <Tree
            treeData={treeData}
            defaultExpandAll
            showLine
            blockNode
          />
        ) : (
          <Empty description="暂无分类，请添加根分类" />
        )}
      </Card>

      <Modal
        title={editingNode ? '编辑分类' : '添加分类'}
        open={modalOpen}
        onOk={handleModalOk}
        onCancel={() => setModalOpen(false)}
        okText="保存"
        cancelText="取消"
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item label="分类名称" name="name" rules={[{ required: true, message: '请输入分类名称' }]}>
            <Input placeholder="如：研发文档" />
          </Form.Item>
          <Form.Item label="上级分类" name="parentId" rules={[{ required: true, message: '请选择上级分类' }]}>
            <Select
              showSearch
              placeholder="选择上级分类"
              options={parentOptions}
              filterOption={(input, option) =>
                (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
              }
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default CategoryManage;
