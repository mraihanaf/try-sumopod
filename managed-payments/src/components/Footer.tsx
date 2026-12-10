import { Link } from '@tanstack/react-router'

export function Footer() {
  return (
    <footer className="mt-auto flex flex-col gap-14 bg-ink px-6 pt-20 pb-12 text-paper md:px-20">
      <div className="flex flex-wrap justify-between gap-12">
        <span className="font-display text-4xl font-semibold tracking-[0.2em]">
          SELVEDGE
        </span>
        <div className="flex gap-24 text-sm">
          <FooterColumn title="Shop">
            <Link to="/" search={{ category: 'women' }}>
              Women
            </Link>
            <Link to="/" search={{ category: 'men' }}>
              Men
            </Link>
          </FooterColumn>
          <FooterColumn title="Account">
            <Link to="/sign-in">Sign in</Link>
            <Link to="/sign-up">Create account</Link>
          </FooterColumn>
        </div>
      </div>
      <p className="text-xs text-[#a79f92]">
        Demo store. Payments by SumoPod managed payment.
      </p>
    </footer>
  )
}

function FooterColumn(props: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3.5">
      <span className="text-xs font-semibold tracking-[0.12em] text-[#a79f92] uppercase">
        {props.title}
      </span>
      {props.children}
    </div>
  )
}
