import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { Injectable, Logger, OnModuleInit } from '@nestjs/common'
import { config } from '../../../config'

// 持久化文件路径（可用环境变量覆盖）
const PATCHES_FILE = process.env['AITOEARN_MODELS_PATCHES_FILE']
  || '/var/lib/aitoearn/models-patches.json'

// Module-level state (shared across all service instances)
// 扩展为整个 config.ai 的补丁，以覆盖 draftGeneration.imageModels
const runtimePatches: any = {}

@Injectable()
export class ModelsConfigService implements OnModuleInit {
  private readonly logger = new Logger(ModelsConfigService.name)

  onModuleInit() {
    this.loadFromDisk()
  }

  private loadFromDisk() {
    try {
      if (!existsSync(PATCHES_FILE)) {
        this.logger.log(`No patches file at ${PATCHES_FILE}, starting clean`)
        return
      }
      const raw = readFileSync(PATCHES_FILE, 'utf8')
      if (!raw.trim())
        return
      const data = JSON.parse(raw)
      if (data && typeof data === 'object') {
        for (const key of Object.keys(data)) {
          (runtimePatches as any)[key] = data[key]
        }
        this.logger.log(`Loaded model patches from ${PATCHES_FILE}`)
      }
    }
    catch (e) {
      this.logger.error(`Failed to load patches from ${PATCHES_FILE}: ${(e as Error).message}`)
    }
  }

  private saveToDisk() {
    try {
      const dir = dirname(PATCHES_FILE)
      if (!existsSync(dir))
        mkdirSync(dir, { recursive: true })
      writeFileSync(PATCHES_FILE, JSON.stringify(runtimePatches, null, 2), 'utf8')
    }
    catch (e) {
      this.logger.error(`Failed to save patches to ${PATCHES_FILE}: ${(e as Error).message}`)
    }
  }

  private get baseConfig() {
    return config.ai.models
  }

  get config() {
    return this.mergeConfig(this.baseConfig, runtimePatches)
  }

  /** 获取包含 draftGeneration 在内的运行时合并配置 */
  get draftGenerationConfig() {
    const base = config.ai.draftGeneration
    const overrides = runtimePatches.draftGeneration
    if (!overrides)
      return base
    return this.mergeConfig(base, overrides)
  }

  /** 获取原始静态配置 */
  get baseConfig_() {
    return this.baseConfig
  }

  /** 动态更新配置（运行时生效 + 持久化到磁盘） */
  patchConfig(patches: Record<string, any>) {
    // Deep merge patches into runtimePatches
    this.deepMergeInto(runtimePatches, patches)
    this.saveToDisk()
    return this.config
  }

  /** 重置运行时补丁，恢复静态配置，并删除磁盘文件 */
  resetConfig() {
    // Clear runtimePatches
    for (const key of Object.keys(runtimePatches)) {
      delete (runtimePatches as any)[key]
    }
    this.saveToDisk()
    return this.baseConfig
  }

  /** 获取数组项的唯一键（优先 name，备选 model） */
  private getItemKey(item: any): string | undefined {
    return item?.name || item?.model
  }

  /** Deep merge source INTO target (mutates target) */
  private deepMergeInto(target: any, source: any): void {
    if (!source || typeof source !== 'object' || Array.isArray(source))
      return
    for (const key of Object.keys(source)) {
      const sourceVal = source[key]
      if (sourceVal === null || sourceVal === undefined)
        continue
      if (Array.isArray(sourceVal)) {
        // Model array: merge by name or model key
        const targetVal = target[key]
        if (Array.isArray(targetVal)) {
          const targetMap = new Map(targetVal.map((item: any) => [this.getItemKey(item), item]))
          for (const item of sourceVal) {
            const itemKey = this.getItemKey(item)
            if (item && typeof item === 'object' && itemKey) {
              const existing = targetMap.get(itemKey)
              if (existing) {
                // Merge: keep existing fields, update with source fields
                for (const k of Object.keys(item)) {
                  if (item[k] !== undefined && item[k] !== null)
                    (existing as any)[k] = item[k]
                }
              }
              else {
                targetMap.set(itemKey, item)
              }
            }
          }
          target[key] = Array.from(targetMap.values())
        }
        else {
          target[key] = sourceVal
        }
      }
      else if (typeof sourceVal === 'object') {
        if (!target[key] || typeof target[key] !== 'object')
          target[key] = {}
        this.deepMergeInto(target[key], sourceVal)
      }
      else {
        target[key] = sourceVal
      }
    }
  }

  /** 深度合并两个配置对象 */
  private mergeConfig(base: any, overrides: any): any {
    if (!overrides)
      return base
    if (!base)
      return overrides

    if (Array.isArray(base) && Array.isArray(overrides)) {
      const baseMap = new Map(base.map((item: any) => [this.getItemKey(item), item]))
      for (const overrideItem of overrides) {
        const itemKey = this.getItemKey(overrideItem)
        if (overrideItem && typeof overrideItem === 'object' && itemKey) {
          const existing = baseMap.get(itemKey)
          if (existing) {
            const merged = { ...existing }
            for (const k of Object.keys(overrideItem)) {
              if (overrideItem[k] !== undefined && overrideItem[k] !== null)
                (merged as any)[k] = overrideItem[k]
            }
            baseMap.set(itemKey, merged)
          }
          else {
            baseMap.set(itemKey, overrideItem)
          }
        }
      }
      // 过滤掉 _deleted: true 的模型
      return Array.from(baseMap.values()).filter((item: any) => !item._deleted)
    }

    const result = { ...base }
    for (const key of Object.keys(overrides)) {
      const baseVal = result[key]
      const overrideVal = overrides[key]
      if (overrideVal === null || overrideVal === undefined)
        continue
      if (Array.isArray(baseVal) && Array.isArray(overrideVal)) {
        const baseMap = new Map(baseVal.map((item: any) => [this.getItemKey(item), item]))
        for (const item of overrideVal) {
          const itemKey = this.getItemKey(item)
          if (item && typeof item === 'object' && itemKey) {
            const existing = baseMap.get(itemKey)
            if (existing) {
              const merged = { ...existing }
              for (const k of Object.keys(item)) {
                if (item[k] !== undefined && item[k] !== null)
                  (merged as any)[k] = item[k]
              }
              baseMap.set(itemKey, merged)
            }
            else {
              baseMap.set(itemKey, item)
            }
          }
        }
        result[key] = Array.from(baseMap.values()).filter((item: any) => !item._deleted)
      }
      else if (Array.isArray(overrideVal) && !Array.isArray(baseVal)) {
        result[key] = overrideVal
      }
      else if (typeof overrideVal === 'object' && typeof baseVal === 'object') {
        result[key] = this.mergeConfig(baseVal, overrideVal)
      }
      else {
        result[key] = overrideVal
      }
    }
    return result
  }
}
