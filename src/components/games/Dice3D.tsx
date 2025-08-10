/**
 * Dice3D
 * -----------------------------------------
 * 双色双骰 3D 动画组件（three.js）
 * - 点击开始后，两粒骰子自屏外飞入并旋转 2~3 秒，再定格为目标点数
 * - 提供 roll(d1, d2, durationMs) Promise，用于外部控制动画与收尾点数
 * - 无外部纹理：使用 Canvas 动态绘制骰面与点数
 */

import React, { useEffect, useImperativeHandle, useRef, forwardRef } from 'react'
import * as THREE from 'three'

/**
 * Dice3DHandle
 * -----------------------------------------
 * 对外暴露的操作：触发一次动画并落在指定点数
 */
export interface Dice3DHandle {
  /** 触发滚动动画到指定两颗骰子的点数（1-6），可选时长（ms），返回在收尾时 resolve */
  roll: (d1: number, d2: number, durationMs?: number) => Promise<void>
}

/**
 * Dice3DProps
 * -----------------------------------------
 * 动画尺寸与样式设置
 */
export interface Dice3DProps {
  /** 画布高度（px） */
  height?: number
  /** 场景背景是否透明（默认透明） */
  transparent?: boolean
  /** className 透传 */
  className?: string
}

/**
 * 创建一张骰面纹理（CanvasTexture）
 * - 白底圆角方块 + 黑色/深色圆点
 */
function createFaceTexture(pips: number): THREE.CanvasTexture {
  const size = 256
  const r = 20
  const margin = 48
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!
  // 背景透明
  ctx.clearRect(0, 0, size, size)

  // 白色圆角方块
  const drawRoundRect = (x: number, y: number, w: number, h: number, rad: number) => {
    ctx.beginPath()
    ctx.moveTo(x + rad, y)
    ctx.arcTo(x + w, y, x + w, y + h, rad)
    ctx.arcTo(x + w, y + h, x, y + h, rad)
    ctx.arcTo(x, y + h, x, y, rad)
    ctx.arcTo(x, y, x + w, y, rad)
    ctx.closePath()
  }
  drawRoundRect(8, 8, size - 16, size - 16, 28)
  ctx.fillStyle = '#ffffff'
  ctx.fill()

  // 轻微内阴影
  const g = ctx.createLinearGradient(0, 0, 0, size)
  g.addColorStop(0, 'rgba(0,0,0,0.06)')
  g.addColorStop(1, 'rgba(0,0,0,0.12)')
  ctx.fillStyle = g
  drawRoundRect(8, 8, size - 16, size - 16, 28)
  ctx.fill()

  // pip 位置
  const cx = size / 2
  const cy = size / 2
  const left = margin
  const right = size - margin
  const top = margin
  const bottom = size - margin

  const pip = (x: number, y: number) => {
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fillStyle = '#111827' // slate-900
    ctx.fill()
  }

  // 按标准骰布局绘制点数
  switch (pips) {
    case 1:
      pip(cx, cy)
      break
    case 2:
      pip(left, top)
      pip(right, bottom)
      break
    case 3:
      pip(left, top)
      pip(cx, cy)
      pip(right, bottom)
      break
    case 4:
      pip(left, top)
      pip(right, top)
      pip(left, bottom)
      pip(right, bottom)
      break
    case 5:
      pip(left, top)
      pip(right, top)
      pip(cx, cy)
      pip(left, bottom)
      pip(right, bottom)
      break
    case 6:
      // 左列
      pip(left, top)
      pip(left, cy)
      pip(left, bottom)
      // 右列
      pip(right, top)
      pip(right, cy)
      pip(right, bottom)
      break
    default:
      pip(cx, cy)
      break
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.anisotropy = 4
  texture.needsUpdate = true
  return texture
}

/**
 * 生成六面纹理（顺序需与 BoxGeometry 面顺序匹配）
 * Three BoxGeometry faces order:
 * +X, -X, +Y, -Y, +Z, -Z
 * 我们按“对面和为 7”的规则映射：
 * 1 ↔ 6, 2 ↔ 5, 3 ↔ 4
 * 初始朝向下，+Z 看到的是 1 点。
 */
function createDiceMaterials(): THREE.MeshBasicMaterial[] {
  const t1 = createFaceTexture(1) // +Z
  const t6 = createFaceTexture(6) // -Z
  const t3 = createFaceTexture(3) // +X
  const t4 = createFaceTexture(4) // -X
  const t2 = createFaceTexture(2) // +Y
  const t5 = createFaceTexture(5) // -Y
  return [
    new THREE.MeshBasicMaterial({ map: t3 }),
    new THREE.MeshBasicMaterial({ map: t4 }),
    new THREE.MeshBasicMaterial({ map: t2 }),
    new THREE.MeshBasicMaterial({ map: t5 }),
    new THREE.MeshBasicMaterial({ map: t1 }),
    new THREE.MeshBasicMaterial({ map: t6 }),
  ]
}

/**
 * 获取指定点数正对镜头（+Z）时的欧拉角
 * 约定：初始状态 +Z=1, -Z=6, +Y=2, -Y=5, +X=3, -X=4
 */
function getEulerForFace(n: number): THREE.Euler {
  switch (n) {
    case 1:
      return new THREE.Euler(0, 0, 0)
    case 6:
      return new THREE.Euler(Math.PI, 0, 0)
    case 2:
      return new THREE.Euler(-Math.PI / 2, 0, 0)
    case 5:
      return new THREE.Euler(Math.PI / 2, 0, 0)
    case 3:
      return new THREE.Euler(0, Math.PI / 2, 0)
    case 4:
      return new THREE.Euler(0, -Math.PI / 2, 0)
    default:
      return new THREE.Euler(0, 0, 0)
  }
}

/**
 * easeOutCubic
 * 位置/旋转插值缓动
 */
function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3)
}

/**
 * Dice3D
 * 3D 双骰动画
 */
const Dice3D = forwardRef<Dice3DHandle, Dice3DProps>(function Dice3D(
  { height = 320, transparent = true, className = '' },
  ref
) {
  const mountRef = useRef<HTMLDivElement | null>(null)
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null)
  const sceneRef = useRef<THREE.Scene | null>(null)
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null)
  const dice1Ref = useRef<THREE.Mesh | null>(null)
  const dice2Ref = useRef<THREE.Mesh | null>(null)
  const rafRef = useRef<number | null>(null)
  const rollingRef = useRef<boolean>(false)

  // 初始化 three 场景
  useEffect(() => {
    const mount = mountRef.current!
    const scene = new THREE.Scene()
    if (!transparent) {
      scene.background = new THREE.Color(0x0b0a12)
    }
    const camera = new THREE.PerspectiveCamera(28, mount.clientWidth / height, 0.1, 100)
    camera.position.set(0, 0.8, 8)

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: transparent })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(mount.clientWidth, height)
    mount.appendChild(renderer.domElement)

    // 轻微环境雾光（用纯色半透明平面模拟）
    const glow = new THREE.Mesh(
      new THREE.SphereGeometry(8, 32, 32),
      new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.06 })
    )
    glow.position.set(0, -0.2, -2)
    scene.add(glow)

    // 地面阴影感（透明圆盘）
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(3.6, 64),
      new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22 })
    )
    floor.rotateX(-Math.PI / 2)
    floor.position.set(0, -1.35, 0)
    scene.add(floor)

    // 两颗骰子
    const materials = createDiceMaterials()
    const geo = new THREE.BoxGeometry(1.4, 1.4, 1.4)
    const dice1 = new THREE.Mesh(geo, materials)
    const dice2 = new THREE.Mesh(geo, materials)
    dice1.position.set(-2.6, 3.4, 0)
    dice2.position.set(2.6, 3.4, 0)
    scene.add(dice1, dice2)

    // 微动
    let t = 0
    const idle = () => {
      t += 0.01
      dice1.rotation.x += 0.001
      dice1.rotation.y += 0.0012
      dice2.rotation.x += 0.0011
      dice2.rotation.y += 0.001
      renderer.render(scene, camera)
      rafRef.current = requestAnimationFrame(idle)
    }
    idle()

    // 保存引用
    sceneRef.current = scene
    cameraRef.current = camera
    rendererRef.current = renderer
    dice1Ref.current = dice1
    dice2Ref.current = dice2

    // 自适应
    const onResize = () => {
      if (!mount || !rendererRef.current || !cameraRef.current) return
      const w = mount.clientWidth
      cameraRef.current.aspect = w / height
      cameraRef.current.updateProjectionMatrix()
      rendererRef.current.setSize(w, height)
    }
    const ro = new ResizeObserver(onResize)
    ro.observe(mount)

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      ro.disconnect()
      renderer.dispose()
      mount.removeChild(renderer.domElement)
      scene.clear()
    }
  }, [height, transparent])

  /**
   * 内部动画：根据目标点数，执行一次飞入+旋转+收尾定格
   */
  function animateTo(d1: number, d2: number, durationMs: number): Promise<void> {
    return new Promise((resolve) => {
      if (!rendererRef.current || !cameraRef.current || !sceneRef.current) {
        resolve()
        return
      }
      const renderer = rendererRef.current
      const camera = cameraRef.current
      const scene = sceneRef.current
      const a = dice1Ref.current!
      const b = dice2Ref.current!

      rollingRef.current = true

      // 起始状态：屏外两侧
      a.position.set(-5.5, 3.6, 0)
      b.position.set(5.5, 3.6, 0)
      a.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI)
      b.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI)

      // 目标姿态（+Z 面为目标点数）
      const qa = new THREE.Quaternion().setFromEuler(getEulerForFace(d1))
      const qb = new THREE.Quaternion().setFromEuler(getEulerForFace(d2))

      const start = performance.now()
      const spinAX = 10 + Math.random() * 6
      const spinAY = 11 + Math.random() * 5
      const spinBX = 12 + Math.random() * 6
      const spinBY = 9 + Math.random() * 6

      const loop = () => {
        const now = performance.now()
        let t = Math.min(1, (now - start) / durationMs)
        const e = easeOutCubic(t)

        // 位移：两侧向内落下
        a.position.x = -5.5 + ( -1.6 - (-5.5)) * e
        a.position.y = 3.6 + (-1.1 - 3.6) * e
        b.position.x =  5.5 + (  1.6 -  5.5) * e
        b.position.y = 3.6 + (-1.1 - 3.6) * e

        // 旋转：前 70% 快速自旋，后 30% slerp 到目标
        if (t < 0.7) {
          a.rotation.x += 0.08 * spinAX
          a.rotation.y += 0.08 * spinAY
          b.rotation.x += 0.08 * spinBX
          b.rotation.y += 0.08 * spinBY
        } else {
          const tt = (t - 0.7) / 0.3
          const se = easeOutCubic(Math.min(1, tt))
          a.quaternion.slerp(qa, se)
          b.quaternion.slerp(qb, se)
        }

        renderer.render(scene, camera)
        if (t < 1) {
          rafRef.current = requestAnimationFrame(loop)
        } else {
          // 最终确保精准对齐
          a.quaternion.copy(qa)
          b.quaternion.copy(qb)
          rollingRef.current = false
          resolve()
        }
      }

      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      rafRef.current = requestAnimationFrame(loop)
    })
  }

  // 暴露 roll 方法
  useImperativeHandle(ref, () => ({
    async roll(d1: number, d2: number, durationMs = 2300) {
      await animateTo(d1, d2, durationMs)
    },
  }))

  return (
    <div
      ref={mountRef}
      className={`relative w-full overflow-hidden rounded-2xl border border-white/10 bg-white/[.03] ${className || ''}`}
      style={{ height }}
      aria-label="3D dice animation"
    />
  )
})

export default Dice3D
