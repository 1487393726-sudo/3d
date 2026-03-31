'use client'

import { emitter } from '@pascal-app/core'
import Image from 'next/image'
import { ActionButton } from './action-button'
import { useI18n } from '../../../i18n'

export function CameraActions() {
  const { locale } = useI18n()
  const isZh = locale === 'zh'

  const goToTopView = () => {
    emitter.emit('camera-controls:top-view')
  }

  const orbitCW = () => {
    emitter.emit('camera-controls:orbit-cw')
  }

  const orbitCCW = () => {
    emitter.emit('camera-controls:orbit-ccw')
  }

  return (
    <div className="flex items-center gap-1">
      <ActionButton
        className="group hover:bg-white/5"
        label={isZh ? '向左旋转' : 'Orbit Left'}
        onClick={orbitCCW}
        size="icon"
        variant="ghost"
      >
        <Image
          alt={isZh ? '向左旋转' : 'Orbit Left'}
          className="h-[28px] w-[28px] -scale-x-100 object-contain opacity-70 transition-opacity group-hover:opacity-100"
          height={28}
          src="/icons/rotate.png"
          width={28}
        />
      </ActionButton>

      <ActionButton
        className="group hover:bg-white/5"
        label={isZh ? '向右旋转' : 'Orbit Right'}
        onClick={orbitCW}
        size="icon"
        variant="ghost"
      >
        <Image
          alt={isZh ? '向右旋转' : 'Orbit Right'}
          className="h-[28px] w-[28px] object-contain opacity-70 transition-opacity group-hover:opacity-100"
          height={28}
          src="/icons/rotate.png"
          width={28}
        />
      </ActionButton>

      <ActionButton
        className="group hover:bg-white/5"
        label={isZh ? '俯视图' : 'Top View'}
        onClick={goToTopView}
        size="icon"
        variant="ghost"
      >
        <Image
          alt={isZh ? '俯视图' : 'Top View'}
          className="h-[28px] w-[28px] object-contain opacity-70 transition-opacity group-hover:opacity-100"
          height={28}
          src="/icons/topview.png"
          width={28}
        />
      </ActionButton>
    </div>
  )
}
