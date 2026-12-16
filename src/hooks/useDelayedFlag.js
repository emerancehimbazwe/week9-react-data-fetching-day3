import { useEffect, useState } from "react"

function useDelayedFlag(flag, delay = 300) {
  const [delayedFlag, setDelayedFlag] = useState(false)

  useEffect(() => {
    if (!flag) {
      setDelayedFlag(false)
      return
    }

    const timer = setTimeout(() => {
      setDelayedFlag(true)
    }, delay)

    return () => clearTimeout(timer)
  }, [flag, delay])

  return delayedFlag
}

export default useDelayedFlag