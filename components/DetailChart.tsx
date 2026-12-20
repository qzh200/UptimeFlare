import { Line } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip as ChartTooltip,
  Legend,
  TimeScale,
} from 'chart.js'
import 'chartjs-adapter-moment'
import { MonitorState, MonitorTarget } from '@/types/config'
import { codeToCountry } from '@/util/iata'
import { useTranslation } from 'react-i18next'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  ChartTooltip,
  Legend,
  TimeScale
)

export default function DetailChart({
  monitor,
  state,
}: {
  monitor: MonitorTarget
  state: MonitorState
}) {
  const { t } = useTranslation('common')

  // Worker 只保留最近 12h 的延迟数据，图表窗口同步为 12h
  const windowMs = 12 * 60 * 60 * 1000
  const windowStart = Date.now() - windowMs
  const latencyData = state.latency[monitor.id]
    .filter((point) => point.time * 1000 >= windowStart)
    .map((point) => ({
      x: point.time * 1000,
      y: point.ping,
      loc: point.loc,
    }))

  let data = {
    datasets: [
      {
        data: latencyData,
        borderColor: '#617ee8',
        backgroundColor: 'rgba(97, 126, 232, 0.10)',
        fill: true,
        borderWidth: 2,
        pointRadius: 0,
        pointHoverRadius: 3,
        pointHoverBackgroundColor: '#617ee8',
        cubicInterpolationMode: 'monotone' as const,
        tension: 0.4,
      },
    ],
  }

  let options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index' as const,
      intersect: false,
    },
    animation: {
      duration: 300,
    },
    plugins: {
      tooltip: {
        callbacks: {
          title: (items: any[]) => {
            if (!items || items.length === 0) return ''
            const d = new Date(items[0].parsed.x)
            const yyyy = d.getFullYear()
            const mo = String(d.getMonth() + 1).padStart(2, '0')
            const dd = String(d.getDate()).padStart(2, '0')
            const hh = String(d.getHours()).padStart(2, '0')
            const mi = String(d.getMinutes()).padStart(2, '0')
            return `${yyyy}-${mo}-${dd} ${hh}:${mi}`
          },
          label: (item: any) => {
            if (item.parsed.y) {
              return `${item.parsed.y}ms (${codeToCountry(item.raw.loc)})`
            }
          },
        },
      },
      legend: {
        display: false,
      },
      title: {
        display: true,
        text: t('Response times'),
        align: 'start' as const,
      },
    },
    scales: {
      x: {
        type: 'time' as const,
        min: windowStart,
        max: Date.now(),
        time: {
          unit: 'hour' as const,
          displayFormats: {
            hour: 'HH:mm',
            minute: 'HH:mm',
          },
        },
        ticks: {
          source: 'auto' as const,
          maxRotation: 0,
          autoSkip: true,
          maxTicksLimit: 12,
          callback: function (this: any, value: string | number) {
            // 强制 24 小时制（HH:mm）
            const d = new Date(value as number)
            const hh = String(d.getHours()).padStart(2, '0')
            const mm = String(d.getMinutes()).padStart(2, '0')
            return `${hh}:${mm}`
          },
        },
      },
    },
  }

  return (
    <div style={{ height: '150px', marginTop: 8 }}>
      <Line options={options} data={data} />
    </div>
  )
}
