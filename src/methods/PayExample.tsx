import {CircleCheck, Clock3} from 'lucide-react'
import type {Language} from '../locale'
import {Wordmark} from '../ui'
import {localize, words, type Slug} from './data'
import {shifts, type Shift} from './shifts'
import './pay-example.css'

const hkd = (amount:number) => 'HK$' + amount.toLocaleString('en-HK')

function story(slug:Slug, shift:Shift) {
  const {hours, days, rate, overtime, end} = shift
  const wage = hkd(rate)
  switch (slug) {
    case 'card': {
      const base = hkd(hours * rate)
      const extra = hkd(overtime / 60 * rate * 1.5)
      return {
        heading:words('What were those extra minutes worth?', `加班 ${overtime} 分鐘，多賺多少？`, `加班 ${overtime} 分钟，多赚多少？`),
        body:words(
          `John earns ${base} for ${hours} hours at ${wage} an hour. At 1.5× his usual rate, the extra ${overtime} minutes add ${extra} to this shift.`,
          `John 的時薪是 ${wage}，正常工作 ${hours} 小時可賺 ${base}。加班費按時薪的 1.5 倍計算，多做 ${overtime} 分鐘就多賺 ${extra}。`,
          `John 的时薪是 ${wage}，正常工作 ${hours} 小时可赚 ${base}。加班费按时薪的 1.5 倍计算，多工作 ${overtime} 分钟就多赚 ${extra}。`
        ),
      }
    }
    case 'face-recognition':
      return {
        heading:words('Which hours count for Mei?', 'Mei 這一更有多少有薪工時？', 'Mei 这一班有多少计薪工时？'),
        body:words(
          `Mei spends ${hours + 1} hours at the bakery. After an hour off for lunch, she earns ${wage} an hour for ${hours} hours of work.`,
          `Mei 在麵包店逗留了 ${hours + 1} 小時。扣除 1 小時無薪休息時間，餘下 ${hours} 小時按時薪 ${wage} 計算。`,
          `Mei 在面包店待了 ${hours + 1} 小时。扣除 1 小时无薪休息时间，剩下 ${hours} 小时按时薪 ${wage} 计算。`
        ),
      }
    case 'fingerprint':
      return {
        heading:words('How does Kit’s day rate add up?', 'Kit 的日薪怎樣計算？', 'Kit 的日薪怎么算？'),
        body:words(
          `Kit works ${hours} hours a day at the workshop, excluding lunch. He earns the full daily rate of ${wage} for each of his ${days} shifts.`,
          `扣除無薪休息時間後，Kit 每天在工場工作 ${hours} 小時。這 ${days} 更都已獲批核，每更均按全日薪金 ${wage} 計算。`,
          `扣除无薪休息时间后，Kit 每天在车间工作 ${hours} 小时。这 ${days} 个班次均已获批，每班都按全天工资 ${wage} 计算。`
        ),
      }
    case 'gps':
      return {
        heading:words('What changes on Sam’s payslip?', '更正時間後，Sam 的薪金怎樣計算？', '更正时间后，Sam 的工资怎么算？'),
        body:words(
          `Once the supervisor approves the ${end} finish, payroll can include Sam’s shift. The unpaid lunch break leaves ${hours} hours at ${wage} an hour.`,
          `主管批核補報的 ${end} 下班時間後，這一更就能計入薪酬。扣除無薪午膳時間，Sam 的 ${hours} 小時工時按時薪 ${wage} 計算。`,
          `主管批准补报的 ${end} 下班时间后，这个班次就能计入工资。扣除无薪午休时间，Sam 的 ${hours} 小时工时按时薪 ${wage} 计算。`
        ),
      }
    case 'wi-fi':
      return {
        heading:words('Four café shifts on one payslip', 'Jo 的四更工時，合計在一張糧單上', 'Jo 的四个班次，汇总在一张工资单上'),
        body:words(
          `Jo works ${hours} hours per shift, excluding lunch. Across ${days} shifts, that’s ${hours * days} paid hours at ${wage} an hour.`,
          `扣除無薪休息時間後，Jo 在咖啡店每更有 ${hours} 小時有薪工時。${days} 更合共 ${hours * days} 小時，按時薪 ${wage} 計算。`,
          `扣除无薪休息时间后，Jo 在咖啡店每班有 ${hours} 小时计薪工时。${days} 个班次共 ${hours * days} 小时，按时薪 ${wage} 计算。`
        ),
      }
  }
}

export function PayExample({slug, language}:{slug:Slug; language:Language}) {
  const t = localize(language)
  const shift = shifts[slug]
  const {person, start, end, rate, hours, days, overtime, daily, total} = shift
  const {heading, body} = story(slug, shift)
  const name = person.split(' ')[0]
  const initials = person.split(' ').map(part => part[0]).join('')
  const duration = (h:number) => h + t(words(' h',' 小時',' 小时'))
  const minutes = (m:number) => m + t(words(' min',' 分鐘',' 分钟'))
  const fullDays = days + t(words(' days',' 天',' 天'))
  const perShift = duration(hours + 1) + (overtime ? ' ' + minutes(overtime) : '')
  const count = t(words(days === 1 ? '1 shift' : days+' shifts', days+' 更', days+' 个班次'))

  return <section id="pay" className="method-pay" aria-labelledby="pay-heading">
    <div className="method-section">
      <div className="method-copy">
        <div className="method-label"><span>03</span>{t(words('Pay breakdown','薪酬明細','工资明细'))}</div>
        <h2 id="pay-heading">{t(heading)}</h2>
        <p>{t(body)}</p>
        <p>{t(words(
          `Once payroll is approved, ${name} can check the payslip in `,
          `薪酬獲批核後，${name} 可到「我的工作」查看`,
          `薪资审批通过后，${name} 可以在“我的工作”中查看`
        ))}<strong>{t(words('My work → My payslips','「我的糧單」','“我的工资单”'))}</strong>{language === 'en' ? '.' : '。'}</p>
      </div>

      <figure className="wage-statement">
        <figcaption>
          <Wordmark/>
          <span><CircleCheck aria-hidden="true"/>{t(words('Approved','已批核','已批准'))}</span>
        </figcaption>
        <div className="wage-person">
          <span aria-hidden="true">{initials}</span>
          <div><b>{person}</b><small>{t(words('Example','例子','示例'))} · {count}</small></div>
          <div className="wage-time"><Clock3 aria-hidden="true"/>{start} – {end}</div>
        </div>
        <dl>
          <div><dt>{t(words('Shift length','每更時數','每班时长'))}</dt><dd>{perShift}</dd></div>
          <div><dt>{t(words('Unpaid break per shift','每更無薪休息時間','每班无薪休息时间'))}</dt><dd>−{duration(1)}</dd></div>
          {days > 1 && <div><dt>{t(words('Hours worked','總工時','总工时'))}</dt><dd>{days} × {duration(hours)} = {duration(days * hours)}</dd></div>}
          <div>
            <dt>{t(words('Base pay','基本薪金','基本工资'))}</dt>
            <dd>{daily ? fullDays : duration(days * hours)} × {hkd(rate)}</dd>
          </div>
          {overtime > 0 && <div><dt>{t(words('Overtime pay','加班費','加班费'))}</dt><dd>{duration(overtime/60)} × {hkd(rate * 1.5)}</dd></div>}
          <div className="wage-total">
            <dt>{t(words('Gross pay','總薪金','工资总额'))}</dt>
            <dd data-total>{hkd(total)}</dd>
          </div>
        </dl>
      </figure>
    </div>
  </section>
}
