"use client";

import {
  createElementHook,
  createElementObject,
  LeafletContextInterface,
  useLeafletContext,
} from '@react-leaflet/core'
import L from 'leaflet'
import { useEffect } from 'react'

type SquareProps = {
  center: [number, number]
  size: number
  pathOptions?: L.PathOptions
}

function getBounds(props:SquareProps) {
  return L.latLng(props.center).toBounds(props.size)
}

function createSquare(props:SquareProps, context:LeafletContextInterface) {
  return createElementObject(new L.Rectangle(getBounds(props)), context)
}

function updateSquare(instance:L.Rectangle, props:SquareProps, prevProps:SquareProps) {
  if (props.center !== prevProps.center || props.size !== prevProps.size) {
    instance.setBounds(getBounds(props))
  }
}

const useSquareElement = createElementHook(createSquare, updateSquare)

export default function Square(props:SquareProps) {
  const context = useLeafletContext()
  const elementRef = useSquareElement(props, context)

  useEffect(() => {
    const container = context.layerContainer || context.map
    const layer = elementRef.current?.instance
    if (!container || !layer) return

    container.addLayer(layer)
    return () => {
      container.removeLayer(layer)
    }
  }, [context, elementRef])

  return null
}
