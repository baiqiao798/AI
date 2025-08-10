/**
 * utils
 * -----------------------------------------
 * 轻量通用工具集合。当前仅提供 cn（className 合并）。
 */

type ClassValue = string | number | null | false | undefined

/**
 * cn
 * -----------------------------------------
 * 合并 className
 */
export function cn(...args: ClassValue[]): string {
  return args.filter(Boolean).join(' ')
}
