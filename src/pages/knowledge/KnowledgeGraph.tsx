import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Card, Row, Col, Typography, Space, Tag, Button, Input, Select, Table, Tabs, Statistic, Progress, Modal, message, Descriptions, Empty, Tooltip, Radio, Badge } from 'antd';
import { SearchOutlined, ReloadOutlined, NodeIndexOutlined, ApartmentOutlined, EyeOutlined, DownloadOutlined, ThunderboltOutlined, CheckCircleOutlined, ClockCircleOutlined, SyncOutlined, CloseCircleOutlined, PlusOutlined, DeleteOutlined, EditOutlined, FullscreenOutlined, ZoomInOutlined, ZoomOutOutlined } from '@ant-design/icons';
import { knowledgeGraphData, graphEntities, graphRelations, graphBuildTasks, knowledgeBases } from '../../mock';
import type { GraphNode, GraphEdge } from '../../types';

const { Title, Text, Paragraph } = Typography;

// 节点类型颜色映射
const nodeTypeColors: Record<string, { bg: string; border: string; text: string; label: string }> = {
  entity: { bg: '#E6F7FF', border: '#1890FF', text: '#1890FF', label: '实体' },
  concept: { bg: '#F9F0FF', border: '#722ED1', text: '#722ED1', label: '概念' },
  document: { bg: '#FFF7E6', border: '#FA8C16', text: '#FA8C16', label: '文档' },
  person: { bg: '#F6FFED', border: '#52C41A', text: '#52C41A', label: '人物' },
  org: { bg: '#FFF1F0', border: '#F5222D', text: '#F5222D', label: '组织' },
  technology: { bg: '#E6FFFB', border: '#13C2C2', text: '#13C2C2', label: '技术' },
  event: { bg: '#FCFFE6', border: '#A0D911', text: '#A0D911', label: '事件' },
};

// 边类型样式
const edgeTypeStyles: Record<string, { color: string; dash: string }> = {
  related_to: { color: '#999', dash: '0' },
  belongs_to: { color: '#52C41A', dash: '0' },
  created_by: { color: '#FA8C16', dash: '0' },
  uses: { color: '#13C2C2', dash: '4 2' },
  mentions: { color: '#1890FF', dash: '0' },
  part_of: { color: '#722ED1', dash: '0' },
  depends_on: { color: '#F5222D', dash: '4 2' },
  references: { color: '#A0D911', dash: '0' },
};

// 力导向图布局算法（简易版）
interface PositionedNode extends GraphNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

function useForceLayout(nodes: GraphNode[], edges: GraphEdge[], width: number, height: number) {
  const [positions, setPositions] = useState<PositionedNode[]>([]);
  const animationRef = useRef<number>(0);

  useEffect(() => {
    if (nodes.length === 0) {
      setPositions([]);
      return;
    }

    // 初始化节点位置（圆形分布）
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) * 0.35;
    const positioned: PositionedNode[] = nodes.map((node, i) => {
      const angle = (i / nodes.length) * Math.PI * 2;
      return {
        ...node,
        x: centerX + radius * Math.cos(angle) + (Math.random() - 0.5) * 20,
        y: centerY + radius * Math.sin(angle) + (Math.random() - 0.5) * 20,
        vx: 0,
        vy: 0,
      };
    });

    const nodeMap = new Map(positioned.map(n => [n.id, n]));
    const edgeList = edges.filter(e => nodeMap.has(e.source) && nodeMap.has(e.target));

    let iteration = 0;
    const maxIterations = 300;

    const simulate = () => {
      if (iteration >= maxIterations) {
        cancelAnimationFrame(animationRef.current);
        setPositions([...positioned]);
        return;
      }

      // 斥力（节点间互相排斥）
      for (let i = 0; i < positioned.length; i++) {
        for (let j = i + 1; j < positioned.length; j++) {
          const dx = positioned[i].x - positioned[j].x;
          const dy = positioned[i].y - positioned[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const force = 2000 / (dist * dist);
          const fx = (dx / dist) * force;
          const fy = (dy / dist) * force;
          positioned[i].vx += fx;
          positioned[i].vy += fy;
          positioned[j].vx -= fx;
          positioned[j].vy -= fy;
        }
      }

      // 引力（边连接的节点互相吸引）
      for (const edge of edgeList) {
        const source = nodeMap.get(edge.source)!;
        const target = nodeMap.get(edge.target)!;
        const dx = target.x - source.x;
        const dy = target.y - source.y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        const force = (dist - 120) * 0.05;
        const fx = (dx / dist) * force;
        const fy = (dy / dist) * force;
        source.vx += fx;
        source.vy += fy;
        target.vx -= fx;
        target.vy -= fy;
      }

      // 中心引力
      for (const node of positioned) {
        const dx = centerX - node.x;
        const dy = centerY - node.y;
        node.vx += dx * 0.01;
        node.vy += dy * 0.01;
      }

      // 更新位置 + 阻尼
      for (const node of positioned) {
        node.vx *= 0.85;
        node.vy *= 0.85;
        node.x += node.vx;
        node.y += node.vy;
        // 边界约束
        node.x = Math.max(40, Math.min(width - 40, node.x));
        node.y = Math.max(30, Math.min(height - 30, node.y));
      }

      iteration++;
      animationRef.current = requestAnimationFrame(simulate);
    };

    simulate();

    return () => {
      cancelAnimationFrame(animationRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nodes, edges, width, height]);

  return positions;
}

// 图谱可视化组件
const GraphVisualization: React.FC<{
  nodes: GraphNode[];
  edges: GraphEdge[];
  onNodeClick?: (node: GraphNode) => void;
}> = ({ nodes, edges, onNodeClick }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dims, setDims] = useState({ width: 800, height: 500 });
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [lastMouse, setLastMouse] = useState({ x: 0, y: 0 });
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);

  useEffect(() => {
    if (containerRef.current) {
      const updateDims = () => {
        if (containerRef.current) {
          setDims({
            width: containerRef.current.clientWidth,
            height: containerRef.current.clientHeight,
          });
        }
      };
      updateDims();
      window.addEventListener('resize', updateDims);
      return () => window.removeEventListener('resize', updateDims);
    }
  }, []);

  const positions = useForceLayout(nodes, edges, dims.width, dims.height);
  const nodeMap = useMemo(() => new Map(positions.map(n => [n.id, n])), [positions]);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget || (e.target as SVGElement).tagName === 'rect') {
      setDragging(true);
      setLastMouse({ x: e.clientX, y: e.clientY });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (dragging) {
      const dx = e.clientX - lastMouse.x;
      const dy = e.clientY - lastMouse.y;
      setPan(prev => ({ x: prev.x + dx, y: prev.y + dy }));
      setLastMouse({ x: e.clientX, y: e.clientY });
    }
  };

  const handleMouseUp = () => setDragging(false);

  const handleWheel = (e: React.WheelEvent) => {
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    setZoom(prev => Math.max(0.3, Math.min(3, prev + delta)));
  };

  const connectedEdges = useMemo(() => {
    if (!hoveredNode && !selectedNode) return null;
    const targetNode = hoveredNode || selectedNode;
    return new Set(
      edges
        .filter(e => e.source === targetNode || e.target === targetNode)
        .map(e => e.id)
    );
  }, [hoveredNode, selectedNode, edges]);

  const connectedNodeIds = useMemo(() => {
    if (!selectedNode) return null;
    const ids = new Set<string>([selectedNode]);
    edges.forEach(e => {
      if (e.source === selectedNode) ids.add(e.target);
      if (e.target === selectedNode) ids.add(e.source);
    });
    return ids;
  }, [selectedNode, edges]);

  return (
    <div
      ref={containerRef}
      style={{ width: '100%', height: 500, background: '#FAFBFC', border: '1px solid #f0f0f0', borderRadius: 6, position: 'relative', overflow: 'hidden', cursor: dragging ? 'grabbing' : 'grab' }}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onWheel={handleWheel}
    >
      <svg width={dims.width} height={dims.height} style={{ display: 'block' }}>
        <defs>
          <marker id="arrowhead" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
            <polygon points="0 0, 8 3, 0 6" fill="#999" />
          </marker>
          <marker id="arrowhead-active" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
            <polygon points="0 0, 8 3, 0 6" fill="#1890FF" />
          </marker>
        </defs>

        <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
          {/* 背景 */}
          <rect x={0} y={0} width={dims.width} height={dims.height} fill="transparent" />

          {/* 边 */}
          {edges.map(edge => {
            const source = nodeMap.get(edge.source);
            const target = nodeMap.get(edge.target);
            if (!source || !target) return null;
            const style = edgeTypeStyles[edge.type] || edgeTypeStyles.related_to;
            const isActive = connectedEdges?.has(edge.id);
            const isDimmed = connectedEdges && !isActive;
            const midX = (source.x + target.x) / 2;
            const midY = (source.y + target.y) / 2;
            return (
              <g key={edge.id} opacity={isDimmed ? 0.15 : 1}>
                <line
                  x1={source.x}
                  y1={source.y}
                  x2={target.x}
                  y2={target.y}
                  stroke={isActive ? '#1890FF' : style.color}
                  strokeWidth={isActive ? 2 : 1}
                  strokeDasharray={style.dash}
                  markerEnd={isActive ? 'url(#arrowhead-active)' : 'url(#arrowhead)'}
                  opacity={0.6}
                />
                {(isActive || zoom > 1.5) && (
                  <text
                    x={midX}
                    y={midY - 4}
                    textAnchor="middle"
                    fontSize={10}
                    fill={isActive ? '#1890FF' : '#666'}
                    style={{ pointerEvents: 'none', userSelect: 'none' }}
                  >
                    {edge.label}
                  </text>
                )}
              </g>
            );
          })}

          {/* 节点 */}
          {positions.map(node => {
            const colors = nodeTypeColors[node.type] || nodeTypeColors.entity;
            const isHovered = hoveredNode === node.id;
            const isSelected = selectedNode === node.id;
            const isConnected = connectedNodeIds?.has(node.id);
            const isDimmed = connectedNodeIds && !isConnected;
            const radius = 18 + (node.weight || 5) * 1.5;
            return (
              <g
                key={node.id}
                transform={`translate(${node.x}, ${node.y})`}
                opacity={isDimmed ? 0.2 : 1}
                style={{ cursor: 'pointer' }}
                onMouseEnter={() => setHoveredNode(node.id)}
                onMouseLeave={() => setHoveredNode(null)}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedNode(isSelected ? null : node.id);
                  onNodeClick?.(node);
                }}
              >
                {/* 外圈光晕（选中/悬停） */}
                {(isHovered || isSelected) && (
                  <circle r={radius + 6} fill={colors.border} opacity={0.15} />
                )}
                {/* 节点圆 */}
                <circle
                  r={radius}
                  fill={colors.bg}
                  stroke={isSelected ? '#1890FF' : colors.border}
                  strokeWidth={isSelected ? 3 : 2}
                />
                {/* 节点文字 */}
                <text
                  textAnchor="middle"
                  dy="0.35em"
                  fontSize={node.label.length > 6 ? 9 : 11}
                  fontWeight={600}
                  fill={colors.text}
                  style={{ pointerEvents: 'none', userSelect: 'none' }}
                >
                  {node.label.length > 8 ? node.label.slice(0, 7) + '…' : node.label}
                </text>
              </g>
            );
          })}
        </g>
      </svg>

      {/* 缩放控制 */}
      <div style={{ position: 'absolute', bottom: 12, right: 12, display: 'flex', flexDirection: 'column', gap: 4 }}>
        <Button size="small" icon={<ZoomInOutlined />} onClick={() => setZoom(prev => Math.min(3, prev + 0.2))} />
        <Button size="small" icon={<ZoomOutOutlined />} onClick={() => setZoom(prev => Math.max(0.3, prev - 0.2))} />
        <Button size="small" icon={<FullscreenOutlined />} onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }); }} />
      </div>

      {/* 图例 */}
      <div style={{ position: 'absolute', top: 12, left: 12, background: 'rgba(255,255,255,0.9)', padding: '8px 12px', borderRadius: 4, border: '1px solid #e8e8e8', fontSize: 12 }}>
        <Text strong style={{ fontSize: 12 }}>节点类型</Text>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4, maxWidth: 280 }}>
          {Object.entries(nodeTypeColors).map(([key, val]) => (
            <Tag key={key} style={{ fontSize: 11, margin: 0, background: val.bg, borderColor: val.border, color: val.text }}>
              {val.label}
            </Tag>
          ))}
        </div>
      </div>

      {/* 节点详情浮窗 */}
      {(hoveredNode || selectedNode) && (() => {
        const nodeId = hoveredNode || selectedNode;
        const node = positions.find(n => n.id === nodeId);
        if (!node) return null;
        const colors = nodeTypeColors[node.type] || nodeTypeColors.entity;
        const nodeEdges = edges.filter(e => e.source === node.id || e.target === node.id);
        return (
          <div style={{ position: 'absolute', top: 12, right: 12, background: '#fff', padding: 12, borderRadius: 6, border: '1px solid #e8e8e8', maxWidth: 260, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
            <Space direction="vertical" size={4} style={{ width: '100%' }}>
              <Space>
                <div style={{ width: 12, height: 12, borderRadius: '50%', background: colors.bg, border: `2px solid ${colors.border}` }} />
                <Text strong>{node.label}</Text>
                <Tag style={{ fontSize: 11 }}>{colors.label}</Tag>
              </Space>
              {node.properties && Object.entries(node.properties).map(([k, v]) => (
                <Text key={k} type="secondary" style={{ fontSize: 12 }}>{k}: {v}</Text>
              ))}
              {node.docName && (
                <Text type="secondary" style={{ fontSize: 12 }}>来源文档: {node.docName}</Text>
              )}
              <Text type="secondary" style={{ fontSize: 12 }}>关联边数: {nodeEdges.length}</Text>
              {selectedNode && (
                <Button size="small" type="link" style={{ padding: 0 }} onClick={() => setSelectedNode(null)}>取消选中</Button>
              )}
            </Space>
          </div>
        );
      })()}
    </div>
  );
};

const KnowledgeGraph: React.FC = () => {
  const [activeTab, setActiveTab] = useState('visualization');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [selectedKbId, setSelectedKbId] = useState<string>('kb001');
  const [buildModalOpen, setBuildModalOpen] = useState(false);
  const [entityModalOpen, setEntityModalOpen] = useState(false);
  const [editingEntity, setEditingEntity] = useState<any>(null);
  const [relationModalOpen, setRelationModalOpen] = useState(false);
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);

  // 过滤后的图谱数据
  const filteredGraphData = useMemo(() => {
    let nodes = knowledgeGraphData.nodes;
    let edges = knowledgeGraphData.edges;

    if (filterType !== 'all') {
      const filteredNodeIds = new Set(nodes.filter(n => n.type === filterType).map(n => n.id));
      // 保留选中类型的节点 + 与之相连的节点
      nodes = nodes.filter(n => n.type === filterType || edges.some(e =>
        (e.source === n.id && filteredNodeIds.has(e.target)) ||
        (e.target === n.id && filteredNodeIds.has(e.source))
      ));
      edges = edges.filter(e => nodes.some(n => n.id === e.source) && nodes.some(n => n.id === e.target));
    }

    if (searchKeyword) {
      nodes = nodes.filter(n => n.label.toLowerCase().includes(searchKeyword.toLowerCase()));
      const nodeIds = new Set(nodes.map(n => n.id));
      edges = edges.filter(e => nodeIds.has(e.source) && nodeIds.has(e.target));
    }

    return { nodes, edges };
  }, [filterType, searchKeyword]);

  // 过滤后的实体
  const filteredEntities = useMemo(() => {
    let result = graphEntities;
    if (searchKeyword) {
      result = result.filter(e => e.name.toLowerCase().includes(searchKeyword.toLowerCase()));
    }
    if (filterType !== 'all') {
      result = result.filter(e => e.type === filterType);
    }
    return result;
  }, [searchKeyword, filterType]);

  // 过滤后的关系
  const filteredRelations = useMemo(() => {
    if (!searchKeyword) return graphRelations;
    return graphRelations.filter(r =>
      r.sourceEntity.toLowerCase().includes(searchKeyword.toLowerCase()) ||
      r.targetEntity.toLowerCase().includes(searchKeyword.toLowerCase()) ||
      r.relation.toLowerCase().includes(searchKeyword.toLowerCase())
    );
  }, [searchKeyword]);

  const entityColumns = [
    { title: '实体名称', dataIndex: 'name', key: 'name', render: (t: string, r: any) => {
      const colors = nodeTypeColors[r.type] || nodeTypeColors.entity;
      return <Space><div style={{ width: 10, height: 10, borderRadius: '50%', background: colors.bg, border: `2px solid ${colors.border}` }} /><Text strong>{t}</Text></Space>;
    }},
    { title: '类型', dataIndex: 'typeLabel', key: 'typeLabel', render: (t: string, r: any) => {
      const colors = nodeTypeColors[r.type] || nodeTypeColors.entity;
      return <Tag color={colors.border}>{t}</Tag>;
    }},
    { title: '提及次数', dataIndex: 'mentionCount', key: 'mentionCount', sorter: (a: any, b: any) => a.mentionCount - b.mentionCount },
    { title: '关联文档', dataIndex: 'docCount', key: 'docCount' },
    { title: '关系数', dataIndex: 'relations', key: 'relations', sorter: (a: any, b: any) => a.relations - b.relations },
    { title: '来源', dataIndex: 'source', key: 'source', render: (s: string) => <Tag>{s}</Tag> },
    { title: '置信度', dataIndex: 'confidence', key: 'confidence', render: (c: number) => {
      const percent = Math.round(c * 100);
      const color = percent >= 90 ? 'green' : percent >= 80 ? 'blue' : 'orange';
      return <Progress percent={percent} size="small" strokeColor={color} format={(p) => `${p}%`} />;
    }},
    { title: '操作', key: 'action', render: (_: unknown, record: any) => (
      <Space>
        <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => { setSelectedNode(record); setActiveTab('visualization'); }}>查看图谱</Button>
        <Button type="link" size="small" icon={<EditOutlined />} onClick={() => { setEditingEntity(record); setEntityModalOpen(true); }}>编辑</Button>
        <Button type="link" size="small" danger icon={<DeleteOutlined />}>删除</Button>
      </Space>
    )},
  ];

  const relationColumns = [
    { title: '源实体', dataIndex: 'sourceEntity', key: 'sourceEntity', render: (t: string, r: any) => <Space><Tag>{r.sourceType}</Tag><Text strong>{t}</Text></Space> },
    { title: '关系', dataIndex: 'relation', key: 'relation', render: (t: string) => <Tag color="blue">{t}</Tag> },
    { title: '目标实体', dataIndex: 'targetEntity', key: 'targetEntity', render: (t: string, r: any) => <Space><Tag>{r.targetType}</Tag><Text strong>{t}</Text></Space> },
    { title: '置信度', dataIndex: 'confidence', key: 'confidence', render: (c: number) => {
      const percent = Math.round(c * 100);
      const color = percent >= 90 ? 'green' : percent >= 80 ? 'blue' : 'orange';
      return <Progress percent={percent} size="small" strokeColor={color} format={(p) => `${p}%`} />;
    }},
    { title: '来源文档', dataIndex: 'docName', key: 'docName', render: (t: string) => <Text type="secondary" style={{ fontSize: 12 }}>{t}</Text> },
    { title: '抽取时间', dataIndex: 'extractedAt', key: 'extractedAt' },
    { title: '操作', key: 'action', render: () => (
      <Space>
        <Button type="link" size="small" icon={<EditOutlined />}>编辑</Button>
        <Button type="link" size="small" danger icon={<DeleteOutlined />}>删除</Button>
      </Space>
    )},
  ];

  const taskStatusMap: Record<string, { color: string; icon: React.ReactNode; text: string }> = {
    completed: { color: 'green', icon: <CheckCircleOutlined />, text: '已完成' },
    processing: { color: 'blue', icon: <SyncOutlined spin />, text: '构建中' },
    pending: { color: 'orange', icon: <ClockCircleOutlined />, text: '等待中' },
    failed: { color: 'red', icon: <CloseCircleOutlined />, text: '失败' },
  };

  const taskColumns = [
    { title: '知识库', dataIndex: 'kbName', key: 'kbName', render: (t: string) => <Text strong>{t}</Text> },
    { title: '文档数', dataIndex: 'docCount', key: 'docCount' },
    { title: '实体数', dataIndex: 'entityCount', key: 'entityCount', render: (c: number) => c > 0 ? <Tag color="cyan">{c}</Tag> : '-' },
    { title: '关系数', dataIndex: 'relationCount', key: 'relationCount', render: (c: number) => c > 0 ? <Tag color="purple">{c}</Tag> : '-' },
    { title: '状态', dataIndex: 'status', key: 'status', render: (s: string, r: any) => {
      const item = taskStatusMap[s] || taskStatusMap.pending;
      return <Tag color={item.color} icon={item.icon}>{item.text}{r.progress ? ` ${r.progress}%` : ''}</Tag>;
    }},
    { title: '模型', dataIndex: 'model', key: 'model', render: (t: string) => <Text type="secondary" style={{ fontSize: 12 }}>{t}</Text> },
    { title: '开始时间', dataIndex: 'startedAt', key: 'startedAt' },
    { title: '耗时', dataIndex: 'duration', key: 'duration', render: (t: string) => t || '-' },
    { title: '操作', key: 'action', render: (_: unknown, record: any) => (
      <Space>
        {record.status === 'completed' && <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => { setSelectedKbId(record.kbId); setActiveTab('visualization'); }}>查看图谱</Button>}
        {record.status === 'completed' && <Button type="link" size="small" icon={<DownloadOutlined />}>导出</Button>}
        {(record.status === 'completed' || record.status === 'failed') && <Button type="link" size="small" icon={<ReloadOutlined />}>重新构建</Button>}
        {record.status === 'processing' && <Button type="link" size="small" danger>终止</Button>}
      </Space>
    )},
  ];

  return (
    <div>
      {/* 统计卡片 */}
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={4}>
          <Card size="small">
            <Statistic title="实体总数" value={graphEntities.length} prefix={<NodeIndexOutlined />} valueStyle={{ color: '#1890FF' }} />
          </Card>
        </Col>
        <Col span={4}>
          <Card size="small">
            <Statistic title="关系总数" value={graphRelations.length} prefix={<ApartmentOutlined />} valueStyle={{ color: '#722ED1' }} />
          </Card>
        </Col>
        <Col span={4}>
          <Card size="small">
            <Statistic title="已构建知识库" value={graphBuildTasks.filter(t => t.status === 'completed').length} prefix={<CheckCircleOutlined />} valueStyle={{ color: '#52C41A' }} />
          </Card>
        </Col>
        <Col span={4}>
          <Card size="small">
            <Statistic title="构建中" value={graphBuildTasks.filter(t => t.status === 'processing').length} prefix={<SyncOutlined spin />} valueStyle={{ color: '#1890FF' }} />
          </Card>
        </Col>
        <Col span={4}>
          <Card size="small">
            <Statistic title="待构建" value={graphBuildTasks.filter(t => t.status === 'pending').length} prefix={<ClockCircleOutlined />} valueStyle={{ color: '#FA8C16' }} />
          </Card>
        </Col>
        <Col span={4}>
          <Card size="small">
            <Statistic title="实体类型数" value={new Set(graphEntities.map(e => e.type)).size} prefix={<ThunderboltOutlined />} valueStyle={{ color: '#13C2C2' }} />
          </Card>
        </Col>
      </Row>

      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <Title level={5} style={{ margin: 0 }}>知识图谱管理</Title>
          <Space>
            <Select
              value={selectedKbId}
              onChange={setSelectedKbId}
              style={{ width: 200 }}
              options={knowledgeBases.map(kb => ({ label: kb.name, value: kb.id }))}
            />
            <Button icon={<ThunderboltOutlined />} type="primary" onClick={() => setBuildModalOpen(true)}>构建图谱</Button>
            <Button icon={<DownloadOutlined />}>导出图谱</Button>
          </Space>
        </div>

        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={[
            {
              key: 'visualization',
              label: '图谱可视化',
              children: (
                <div>
                  {/* 工具栏 */}
                  <Row gutter={16} style={{ marginBottom: 16 }}>
                    <Col span={8}>
                      <Input
                        placeholder="搜索节点名称..."
                        prefix={<SearchOutlined />}
                        value={searchKeyword}
                        onChange={(e) => setSearchKeyword(e.target.value)}
                        allowClear
                      />
                    </Col>
                    <Col span={6}>
                      <Select
                        placeholder="按类型筛选"
                        style={{ width: '100%' }}
                        value={filterType}
                        onChange={setFilterType}
                        allowClear
                        options={[
                          { label: '全部类型', value: 'all' },
                          ...Object.entries(nodeTypeColors).map(([key, val]) => ({ label: val.label, value: key })),
                        ]}
                      />
                    </Col>
                    <Col span={10} style={{ textAlign: 'right' }}>
                      <Space>
                        <Text type="secondary" style={{ fontSize: 12 }}>
                          节点: {filteredGraphData.nodes.length} / 边: {filteredGraphData.edges.length}
                        </Text>
                        <Button size="small" icon={<ReloadOutlined />} onClick={() => { setSearchKeyword(''); setFilterType('all'); }}>重置</Button>
                      </Space>
                    </Col>
                  </Row>

                  {/* 图谱可视化 */}
                  {filteredGraphData.nodes.length > 0 ? (
                    <GraphVisualization
                      nodes={filteredGraphData.nodes}
                      edges={filteredGraphData.edges}
                      onNodeClick={(node) => setSelectedNode(node)}
                    />
                  ) : (
                    <Empty description="未找到匹配的图谱数据" style={{ padding: 60 }} />
                  )}

                  {/* 选中节点详情 */}
                  {selectedNode && (
                    <Card size="small" title={`节点详情: ${selectedNode.label}`} style={{ marginTop: 16 }} extra={<Button size="small" type="link" onClick={() => setSelectedNode(null)}>关闭</Button>}>
                      <Descriptions column={3} size="small">
                        <Descriptions.Item label="名称">{selectedNode.label}</Descriptions.Item>
                        <Descriptions.Item label="类型">
                          <Tag color={nodeTypeColors[selectedNode.type]?.border}>{nodeTypeColors[selectedNode.type]?.label}</Tag>
                        </Descriptions.Item>
                        <Descriptions.Item label="权重">{selectedNode.weight || '-'}</Descriptions.Item>
                        {selectedNode.docName && <Descriptions.Item label="来源文档">{selectedNode.docName}</Descriptions.Item>}
                        {selectedNode.properties && Object.entries(selectedNode.properties).map(([k, v]) => (
                          <Descriptions.Item key={k} label={k}>{v}</Descriptions.Item>
                        ))}
                      </Descriptions>
                      {/* 相关节点 */}
                      <div style={{ marginTop: 12 }}>
                        <Text strong style={{ fontSize: 13 }}>关联节点:</Text>
                        <div style={{ marginTop: 8 }}>
                          <Space wrap>
                            {knowledgeGraphData.edges
                              .filter(e => e.source === selectedNode.id || e.target === selectedNode.id)
                              .map(e => {
                                const connectedId = e.source === selectedNode.id ? e.target : e.source;
                                const connectedNode = knowledgeGraphData.nodes.find(n => n.id === connectedId);
                                if (!connectedNode) return null;
                                const colors = nodeTypeColors[connectedNode.type] || nodeTypeColors.entity;
                                return (
                                  <Tooltip key={e.id} title={`${e.label} → ${connectedNode.label}`}>
                                    <Tag style={{ cursor: 'pointer' }} color={colors.border}>
                                      {e.label}: {connectedNode.label}
                                    </Tag>
                                  </Tooltip>
                                );
                              })}
                          </Space>
                        </div>
                      </div>
                    </Card>
                  )}

                  {/* 操作提示 */}
                  <div style={{ marginTop: 12, padding: 10, background: '#E6F7FF', border: '1px solid #91D5FF', borderRadius: 4 }}>
                    <Space>
                      <EyeOutlined style={{ color: '#1890FF' }} />
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        操作提示: 拖拽空白处可平移图谱 · 滚轮缩放 · 点击节点查看关联关系 · 悬停节点查看详情
                      </Text>
                    </Space>
                  </div>
                </div>
              ),
            },
            {
              key: 'entities',
              label: '实体管理',
              children: (
                <div>
                  <Row gutter={16} style={{ marginBottom: 16 }}>
                    <Col span={8}>
                      <Input
                        placeholder="搜索实体名称..."
                        prefix={<SearchOutlined />}
                        value={searchKeyword}
                        onChange={(e) => setSearchKeyword(e.target.value)}
                        allowClear
                      />
                    </Col>
                    <Col span={6}>
                      <Select
                        placeholder="按类型筛选"
                        style={{ width: '100%' }}
                        value={filterType}
                        onChange={setFilterType}
                        allowClear
                        options={[
                          { label: '全部类型', value: 'all' },
                          ...Object.entries(nodeTypeColors).map(([key, val]) => ({ label: val.label, value: key })),
                        ]}
                      />
                    </Col>
                    <Col span={10} style={{ textAlign: 'right' }}>
                      <Space>
                        <Button icon={<PlusOutlined />} type="primary" onClick={() => { setEditingEntity(null); setEntityModalOpen(true); }}>新增实体</Button>
                        <Button icon={<DownloadOutlined />}>导出</Button>
                      </Space>
                    </Col>
                  </Row>
                  <Table
                    columns={entityColumns}
                    dataSource={filteredEntities}
                    rowKey="id"
                    pagination={{ pageSize: 10, showTotal: (t) => `共 ${t} 个实体` }}
                  />
                </div>
              ),
            },
            {
              key: 'relations',
              label: '关系管理',
              children: (
                <div>
                  <Row gutter={16} style={{ marginBottom: 16 }}>
                    <Col span={8}>
                      <Input
                        placeholder="搜索实体或关系..."
                        prefix={<SearchOutlined />}
                        value={searchKeyword}
                        onChange={(e) => setSearchKeyword(e.target.value)}
                        allowClear
                      />
                    </Col>
                    <Col span={16} style={{ textAlign: 'right' }}>
                      <Space>
                        <Button icon={<PlusOutlined />} type="primary" onClick={() => setRelationModalOpen(true)}>新增关系</Button>
                        <Button icon={<DownloadOutlined />}>导出</Button>
                      </Space>
                    </Col>
                  </Row>
                  <Table
                    columns={relationColumns}
                    dataSource={filteredRelations}
                    rowKey="id"
                    pagination={{ pageSize: 10, showTotal: (t) => `共 ${t} 条关系` }}
                  />
                </div>
              ),
            },
            {
              key: 'tasks',
              label: '构建任务',
              children: (
                <div>
                  <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'flex-end' }}>
                    <Button icon={<ThunderboltOutlined />} type="primary" onClick={() => setBuildModalOpen(true)}>新建构建任务</Button>
                  </div>
                  <Table
                    columns={taskColumns}
                    dataSource={graphBuildTasks}
                    rowKey="id"
                    pagination={false}
                  />
                </div>
              ),
            },
          ]}
        />
      </Card>

      {/* 构建图谱弹窗 */}
      <Modal
        title="构建知识图谱"
        open={buildModalOpen}
        onCancel={() => setBuildModalOpen(false)}
        onOk={() => { message.success('图谱构建任务已创建，预计需要 15-30 分钟'); setBuildModalOpen(false); }}
        okText="开始构建"
        cancelText="取消"
        width={560}
      >
        <div style={{ marginBottom: 16 }}>
          <Text strong>选择知识库</Text>
          <Select
            value={selectedKbId}
            onChange={setSelectedKbId}
            style={{ width: '100%', marginTop: 8 }}
            options={knowledgeBases.map(kb => ({ label: `${kb.name} (${kb.docCount}篇文档)`, value: kb.id }))}
          />
        </div>
        <div style={{ marginBottom: 16 }}>
          <Text strong>抽取模型</Text>
          <Select defaultValue="Qwen2.5-72B-Instruct" style={{ width: '100%', marginTop: 8 }}>
            <Select.Option value="Qwen2.5-72B-Instruct">Qwen2.5-72B-Instruct (推荐)</Select.Option>
            <Select.Option value="Qwen2.5-14B-Instruct">Qwen2.5-14B-Instruct (快速)</Select.Option>
            <Select.Option value="deepseek-v3">DeepSeek-V3</Select.Option>
          </Select>
        </div>
        <div style={{ marginBottom: 16 }}>
          <Text strong>抽取配置</Text>
          <div style={{ marginTop: 8 }}>
            <Space direction="vertical">
              <Radio.Group defaultValue="auto">
                <Radio value="auto">自动抽取 (实体 + 关系)</Radio>
                <Radio value="entity_only">仅抽取实体</Radio>
                <Radio value="custom">自定义抽取规则</Radio>
              </Radio.Group>
            </Space>
          </div>
        </div>
        <div style={{ padding: 12, background: '#FFF7E6', border: '1px solid #FFD591', borderRadius: 4 }}>
          <Space direction="vertical" size={4}>
            <Text type="warning" style={{ fontSize: 12 }}>
              ⚠️ 构建过程将消耗较多计算资源，预计耗时与文档数量成正比
            </Text>
            <Text type="secondary" style={{ fontSize: 12 }}>
              构建完成后，实体和关系将自动入库，可在"实体管理"和"关系管理"中查看和编辑
            </Text>
          </Space>
        </div>
      </Modal>

      {/* 实体编辑弹窗 */}
      <Modal
        title={editingEntity ? '编辑实体' : '新增实体'}
        open={entityModalOpen}
        onCancel={() => setEntityModalOpen(false)}
        onOk={() => { message.success(editingEntity ? '实体已更新' : '实体已创建'); setEntityModalOpen(false); }}
        okText="保存"
        cancelText="取消"
        width={480}
      >
        <div style={{ marginBottom: 16 }}>
          <Text strong>实体名称</Text>
          <Input defaultValue={editingEntity?.name} placeholder="请输入实体名称" style={{ marginTop: 8 }} />
        </div>
        <div style={{ marginBottom: 16 }}>
          <Text strong>实体类型</Text>
          <Select
            defaultValue={editingEntity?.type}
            style={{ width: '100%', marginTop: 8 }}
            options={Object.entries(nodeTypeColors).map(([key, val]) => ({ label: val.label, value: key }))}
          />
        </div>
        <div style={{ marginBottom: 16 }}>
          <Text strong>属性描述</Text>
          <Input.TextArea defaultValue={editingEntity?.properties?.description} rows={3} placeholder="请输入实体属性描述" style={{ marginTop: 8 }} />
        </div>
      </Modal>

      {/* 关系新增弹窗 */}
      <Modal
        title="新增关系"
        open={relationModalOpen}
        onCancel={() => setRelationModalOpen(false)}
        onOk={() => { message.success('关系已创建'); setRelationModalOpen(false); }}
        okText="保存"
        cancelText="取消"
        width={520}
      >
        <div style={{ marginBottom: 16 }}>
          <Text strong>源实体</Text>
          <Select
            showSearch
            placeholder="选择源实体"
            style={{ width: '100%', marginTop: 8 }}
            options={graphEntities.map(e => ({ label: `${e.name} (${e.typeLabel})`, value: e.id }))}
          />
        </div>
        <div style={{ marginBottom: 16 }}>
          <Text strong>关系类型</Text>
          <Select defaultValue="related_to" style={{ width: '100%', marginTop: 8 }}>
            <Select.Option value="related_to">关联 (related_to)</Select.Option>
            <Select.Option value="belongs_to">属于 (belongs_to)</Select.Option>
            <Select.Option value="created_by">创建者 (created_by)</Select.Option>
            <Select.Option value="uses">使用 (uses)</Select.Option>
            <Select.Option value="mentions">提及 (mentions)</Select.Option>
            <Select.Option value="part_of">部分 (part_of)</Select.Option>
            <Select.Option value="depends_on">依赖 (depends_on)</Select.Option>
            <Select.Option value="references">引用 (references)</Select.Option>
          </Select>
        </div>
        <div style={{ marginBottom: 16 }}>
          <Text strong>目标实体</Text>
          <Select
            showSearch
            placeholder="选择目标实体"
            style={{ width: '100%', marginTop: 8 }}
            options={graphEntities.map(e => ({ label: `${e.name} (${e.typeLabel})`, value: e.id }))}
          />
        </div>
        <div style={{ marginBottom: 16 }}>
          <Text strong>置信度</Text>
          <Select defaultValue={0.9} style={{ width: '100%', marginTop: 8 }}>
            <Select.Option value={1.0}>100% (确认)</Select.Option>
            <Select.Option value={0.9}>90% (高)</Select.Option>
            <Select.Option value={0.8}>80% (中)</Select.Option>
            <Select.Option value={0.6}>60% (低)</Select.Option>
          </Select>
        </div>
      </Modal>
    </div>
  );
};

export default KnowledgeGraph;
