'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Input, Dropdown, Space } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import type { InputRef, MenuProps } from 'antd';
import { useAppDispatch, useAppSelector } from '@weiz-nav/store/hooks';
import { performDebouncedSearch } from '@weiz-nav/store/slices/searchSlice';
import { setSearchEngine } from '@weiz-nav/store/slices/settingsSlice';
import { SEARCH_ENGINES, getSearchUrl, getSearchEngine } from '@weiz-nav/core/search';
import { storageService } from '@weiz-nav/services/storage';
import { getFaviconUrl } from '@weiz-nav/services/api/favicon';

/**
 * SearchBar 组件
 * 实现搜索栏功能，包括：
 * - 站内实时搜索（防抖）
 * - 搜索引擎切换
 * - 回车键打开外部搜索引擎
 * - 清除搜索
 */
export default function SearchBar() {
  const dispatch = useAppDispatch();

  // 从 Redux 获取状态
  const searchQuery = useAppSelector((state) => state.search.query);
  const currentEngineId = useAppSelector((state) => state.settings.searchEngine);
  const settings = useAppSelector((state) => state.settings);

  // 本地状态
  const [inputValue, setInputValue] = useState(searchQuery);
  const [mounted, setMounted] = useState(false);
  const inputRef = useRef<InputRef>(null);

  // 等待客户端挂载，避免 hydration 错误
  useEffect(() => {
    setMounted(true);
  }, []);

  // 监听 Command+K / Ctrl+K 快捷键快速聚焦搜索框
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        if (inputRef.current?.input && inputRef.current.input.offsetParent !== null) {
          e.preventDefault();
          inputRef.current.focus();
        }
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  // 获取当前搜索引擎配置 - 服务端渲染时使用默认值
  const currentEngine = getSearchEngine(mounted ? currentEngineId : 'google');

  // 同步 Redux 状态到本地输入框
  useEffect(() => {
    setInputValue(searchQuery);
  }, [searchQuery]);

  // 使用 useCallback 缓存事件处理函数

  /**
   * 处理输入变化
   * 触发防抖搜索
   */
  const handleInputChange = React.useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      setInputValue(value);

      // 触发防抖搜索
      dispatch(performDebouncedSearch(value));
    },
    [dispatch]
  );

  /**
   * 处理回车键
   * 在新标签页打开外部搜索引擎
   */
  const handleSearch = React.useCallback(
    (value: string) => {
      const trimmedValue = value.trim();

      if (trimmedValue) {
        // 打开外部搜索引擎
        const searchUrl = getSearchUrl(currentEngineId, trimmedValue);
        window.open(searchUrl, '_blank', 'noopener,noreferrer');
      }
    },
    [currentEngineId]
  );

  /**
   * 处理搜索引擎切换
   */
  const handleEngineChange = React.useCallback(
    (engineId: string) => {
      dispatch(setSearchEngine(engineId));

      // 保存到 LocalStorage
      const updatedSettings = {
        ...settings,
        searchEngine: engineId,
      };
      storageService.saveSettings(updatedSettings);
    },
    [dispatch, settings]
  );

  /**
   * 搜索引擎图标组件，支持加载失败回退
   */
  const EngineIcon: React.FC<{ iconUrl: string; name: string; size?: number }> = ({
    iconUrl,
    name,
    size = 20,
  }) => {
    const [hasError, setHasError] = useState(false);
    const faviconUrl = getFaviconUrl(iconUrl);

    // 如果图标加载失败，显示默认搜索图标
    if (hasError || !faviconUrl) {
      return (
        <SearchOutlined
          style={{
            fontSize: size,
            display: 'flex',
            alignItems: 'center',
            color: 'inherit',
          }}
        />
      );
    }

    return (
      <img
        src={faviconUrl}
        alt={`${name} 图标`}
        width={size}
        height={size}
        loading="lazy"
        style={{ objectFit: 'contain', borderRadius: '50%' }}
        onError={() => {
          console.warn(`搜索引擎图标加载失败: ${faviconUrl}`);
          setHasError(true);
        }}
      />
    );
  };

  /**
   * 构建搜索引擎下拉菜单 - 使用 useMemo 缓存
   */
  const menuItems: MenuProps['items'] = React.useMemo(
    () =>
      SEARCH_ENGINES.map((engine: any) => ({
        key: engine.id,
        label: (
          <Space>
            <EngineIcon iconUrl={engine.icon} name={engine.name} size={16} />
            <span>{engine.name}</span>
          </Space>
        ),
        onClick: () => handleEngineChange(engine.id),
      })),
    [handleEngineChange]
  );

  /**
   * 获取搜索引擎图标
   */
  const getEngineIcon = React.useCallback(
    (iconUrl: string) => {
      return <EngineIcon iconUrl={iconUrl} name={currentEngine.name} size={20} />;
    },
    [currentEngine.name]
  );

  /**
   * 处理键盘事件 - 使用 useCallback 缓存
   */
  const handleKeyPress = React.useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter') {
        handleSearch(inputValue);
        setInputValue('');
        dispatch(performDebouncedSearch(''));
      }
    },
    [handleSearch, inputValue, dispatch]
  );

  return (
    <div className="w-full max-w-2xl" role="search" aria-label="搜索导航">
      <Input
        ref={inputRef}
        placeholder="输入关键词进行站内搜索，或按回车键进行全网搜索"
        value={inputValue}
        onChange={handleInputChange}
        onKeyDown={handleKeyPress}
        allowClear
        prefix={
          <div className="flex items-center mr-1">
            <Dropdown menu={{ items: menuItems }} trigger={['click']} placement="bottomLeft">
              <div
                className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity"
                aria-label={`当前搜索引擎：${currentEngine.name}，点击切换搜索引擎`}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    (e.currentTarget as HTMLElement).click();
                  }
                }}
              >
                {getEngineIcon(currentEngine.icon)}
              </div>
            </Dropdown>
            <span className="h-4 w-px bg-gray-200 dark:bg-neutral-600 ml-1" aria-hidden="true" />
          </div>
        }
        suffix={
          <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-xs font-sans text-gray-400 dark:text-gray-500 select-none pointer-events-none">
            ⌘K
          </kbd>
        }
        className="search-bar-modern h-9! py-1! rounded-full! bg-white border hover:border-primary dark:hover:border-primary focus-within:border-primary dark:focus-within:border-primary transition-all"
        aria-label="搜索输入框"
        role="searchbox"
        aria-describedby="search-description"
      />
      <span id="search-description" className="sr-only">
        输入关键词进行站内搜索，或按回车键使用外部搜索引擎搜索
      </span>
    </div>
  );
}
