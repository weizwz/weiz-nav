'use client';

import React, { useMemo, useRef, useState } from 'react';
import { Empty, Input, Popover, Tabs } from 'antd';
import * as Icons from '@ant-design/icons';

const DIRECTION_ICONS = [
  'StepBackward',
  'StepForward',
  'FastBackward',
  'FastForward',
  'Shrink',
  'ArrowsAlt',
  'Down',
  'Up',
  'Left',
  'Right',
  'CaretUp',
  'CaretDown',
  'CaretLeft',
  'CaretRight',
  'UpCircle',
  'DownCircle',
  'LeftCircle',
  'RightCircle',
  'DoubleRight',
  'DoubleLeft',
  'VerticalLeft',
  'VerticalRight',
  'VerticalAlignTop',
  'VerticalAlignMiddle',
  'VerticalAlignBottom',
  'Forward',
  'Backward',
  'Rollback',
  'Enter',
  'Retweet',
  'Swap',
  'SwapLeft',
  'SwapRight',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'PlayCircle',
  'UpSquare',
  'DownSquare',
  'LeftSquare',
  'RightSquare',
  'Login',
  'Logout',
  'MenuFold',
  'MenuUnfold',
  'BorderBottom',
  'BorderHorizontal',
  'BorderInner',
  'BorderOuter',
  'BorderLeft',
  'BorderRight',
  'BorderTop',
  'BorderVerticle',
  'PicCenter',
  'PicLeft',
  'PicRight',
  'RadiusBottomleft',
  'RadiusBottomright',
  'RadiusUpleft',
  'RadiusUpright',
  'Fullscreen',
  'FullscreenExit',
];

const SUGGESTION_ICONS = [
  'Question',
  'QuestionCircle',
  'Plus',
  'PlusCircle',
  'Pause',
  'PauseCircle',
  'Minus',
  'MinusCircle',
  'PlusSquare',
  'MinusSquare',
  'Info',
  'InfoCircle',
  'Exclamation',
  'ExclamationCircle',
  'Close',
  'CloseCircle',
  'CloseSquare',
  'Check',
  'CheckCircle',
  'CheckSquare',
  'ClockCircle',
  'Warning',
  'IssuesClose',
  'Stop',
];

const EDITOR_ICONS = [
  'Edit',
  'Form',
  'Copy',
  'Scissor',
  'Delete',
  'Snippets',
  'Diff',
  'Highlight',
  'AlignCenter',
  'AlignLeft',
  'AlignRight',
  'BgColors',
  'Bold',
  'Italic',
  'Underline',
  'Strikethrough',
  'Redo',
  'Undo',
  'ZoomIn',
  'ZoomOut',
  'FontColors',
  'FontSize',
  'LineHeight',
  'Dash',
  'SmallDash',
  'SortAscending',
  'SortDescending',
  'Drag',
  'OrderedList',
  'UnorderedList',
  'RadiusSetting',
  'ColumnWidth',
  'ColumnHeight',
];

const DATA_ICONS = [
  'AreaChart',
  'PieChart',
  'BarChart',
  'DotChart',
  'LineChart',
  'RadarChart',
  'HeatMap',
  'Fall',
  'Rise',
  'Stock',
  'BoxPlot',
  'Fund',
  'Sliders',
];

const LOGO_ICONS = [
  'Android',
  'Apple',
  'Windows',
  'Ie',
  'IeCircle',
  'IeSquare',
  'Chrome',
  'Github',
  'Aliwangwang',
  'Dingding',
  'WeiboSquare',
  'WeiboCircle',
  'TaobaoCircle',
  'Html5',
  'Weibo',
  'Twitter',
  'TwitterCircle',
  'TwitterSquare',
  'Wechat',
  'WhatsApp',
  'Youtube',
  'AlipayCircle',
  'Taobao',
  'TaobaoSquare',
  'Dingtalk',
  'DingtalkCircle',
  'DingtalkSquare',
  'Skype',
  'Qq',
  'QqCircle',
  'QqSquare',
  'MediumWorkmark',
  'Gitlab',
  'Medium',
  'MediumCircle',
  'MediumSquare',
  'Linkedin',
  'GooglePlus',
  'GooglePlusCircle',
  'GooglePlusSquare',
  'Dropbox',
  'DropboxCircle',
  'DropboxSquare',
  'Facebook',
  'Codepen',
  'CodepenSquare',
  'CodeSandbox',
  'CodeSandboxSquare',
  'CodeSandboxCircle',
  'Amazon',
  'AmazonCircle',
  'AmazonSquare',
  'Google',
  'GoogleCircle',
  'GoogleSquare',
  'CodepenCircle',
  'Alipay',
  'AlipaySquare',
  'AntDesign',
  'AntCloud',
  'Aliyun',
  'Zhihu',
  'ZhihuCircle',
  'ZhihuSquare',
  'Slack',
  'SlackCircle',
  'SlackSquare',
  'Behance',
  'BehanceCircle',
  'BehanceSquare',
  'Dribbble',
  'DribbbleCircle',
  'DribbbleSquare',
  'Instagram',
  'Yuque',
  'Alibaba',
  'Yahoo',
  'Reddit',
  'RedditCircle',
  'RedditSquare',
  'Sketch',
  'SketchCircle',
  'SketchSquare',
  'WechatWork',
  'OpenAI',
  'Anthropic',
  'Claude',
  'Gemini',
  'Mistral',
  'DeepSeek',
  'Qwen',
  'Perplexity',
  'HuggingFace',
  'Ollama',
  'Replicate',
  'ElevenLabs',
  'Telegram',
  'Mastodon',
  'Threads',
  'Snapchat',
  'Discord',
  'X',
  'Bilibili',
  'Pinterest',
  'TikTok',
  'Spotify',
  'Twitch',
  'Linux',
  'Java',
  'JavaScript',
  'Python',
  'Ruby',
  'DotNet',
  'Kubernetes',
  'Docker',
  'Baidu',
  'HarmonyOS',
];

const resolveIconNames = (baseNames: string[]): string[] =>
  baseNames
    .map((n) => {
      if (`${n}Outlined` in Icons) return `${n}Outlined`;
      if (`${n}Filled` in Icons) return `${n}Filled`;
      if (`${n}TwoTone` in Icons) return `${n}TwoTone`;
      return null;
    })
    .filter((n): n is string => n !== null);

const CATEGORIZED_SET = new Set([
  ...DIRECTION_ICONS,
  ...SUGGESTION_ICONS,
  ...EDITOR_ICONS,
  ...DATA_ICONS,
  ...LOGO_ICONS,
]);

let cachedIconData: {
  categories: Record<string, string[]>;
  allIcons: string[];
} | null = null;

function getIconData() {
  if (cachedIconData) return cachedIconData;
  if (typeof window === 'undefined') {
    return { categories: {} as Record<string, string[]>, allIcons: [] as string[] };
  }

  const allBaseNames = Object.keys(Icons)
    .map((n) => n.replace(/(Outlined|Filled|TwoTone)$/, ''))
    .filter(
      (n, i, arr) =>
        (`${n}Outlined` in Icons || `${n}Filled` in Icons || `${n}TwoTone` in Icons) &&
        arr.indexOf(n) === i
    );

  const categories: Record<string, string[]> = {
    通用: resolveIconNames(allBaseNames.filter((n) => !CATEGORIZED_SET.has(n))),
    品牌: resolveIconNames(LOGO_ICONS),
    数据: resolveIconNames(DATA_ICONS),
    提示: resolveIconNames(SUGGESTION_ICONS),
    编辑: resolveIconNames(EDITOR_ICONS),
    方向: resolveIconNames(DIRECTION_ICONS),
  };

  cachedIconData = {
    categories,
    allIcons: Array.from(new Set(Object.values(categories).flat())),
  };
  return cachedIconData;
}

interface IconPickerProps {
  value?: string;
  onChange?: (value: string) => void;
}

/**
 * 图标选择器组件
 */
export const IconPicker: React.FC<IconPickerProps> = ({ value = 'AppstoreOutlined', onChange }) => {
  const [open, setOpen] = useState(false);
  const [searchText, setSearchText] = useState('');
  const inputClickedRef = useRef(false);

  const handleIconSelect = (iconName: string) => {
    onChange?.(iconName);
    setSearchText('');
    setOpen(false);
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen && inputClickedRef.current) {
      inputClickedRef.current = false;
      return;
    }
    setOpen(nextOpen);
    if (!nextOpen) {
      setSearchText('');
    }
  };

  // 渲染图标
  const renderIcon = (iconName: string) => {
    const IconComponent = (Icons as any)[iconName];
    return IconComponent ? <IconComponent /> : null;
  };

  const { categories, allIcons } = open ? getIconData() : { categories: {}, allIcons: [] };

  const keyword = searchText.trim().toLowerCase();
  const filteredIcons = useMemo(() => {
    if (!keyword) return [];
    return allIcons.filter((name) => name.toLowerCase().includes(keyword));
  }, [keyword, allIcons]);

  const renderIconGrid = (icons: string[]) => (
    <div className="h-48 overflow-y-auto">
      {icons.length === 0 ? (
        <div className="h-full flex items-center justify-center">
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="未找到匹配图标" />
        </div>
      ) : (
        <div className="grid grid-cols-10 gap-1 p-2">
          {icons.map((iconName) => (
            <button
              key={iconName}
              type="button"
              className={`w-9 h-9 flex items-center justify-center text-base hover:bg-blue-50 dark:hover:bg-gray-700 rounded cursor-pointer transition-colors border hover:border-blue-400 ${
                iconName === value
                  ? 'bg-blue-50 border-blue-400 dark:bg-gray-700'
                  : 'border-transparent'
              }`}
              onClick={() => handleIconSelect(iconName)}
              title={iconName}
            >
              {renderIcon(iconName)}
            </button>
          ))}
        </div>
      )}
    </div>
  );

  const content = open ? (
    <div className="w-[480px]">
      {keyword ? (
        renderIconGrid(filteredIcons)
      ) : (
        <Tabs
          size="small"
          items={Object.entries(categories).map(([category, icons]) => ({
            key: category,
            label: category,
            children: renderIconGrid(icons),
          }))}
        />
      )}
    </div>
  ) : null;

  return (
    <Popover
      content={content}
      title="选择图标"
      trigger="click"
      open={open}
      onOpenChange={handleOpenChange}
      placement="bottomLeft"
    >
      <Input
        value={open ? searchText : value}
        placeholder={open ? `${value}（输入关键词搜索）` : '点击选择图标'}
        allowClear={open}
        prefix={<span className="text-lg">{renderIcon(value)}</span>}
        onMouseDown={() => {
          if (open) inputClickedRef.current = true;
        }}
        onChange={(e) => {
          setSearchText(e.target.value);
          if (!open) setOpen(true);
        }}
      />
    </Popover>
  );
};
