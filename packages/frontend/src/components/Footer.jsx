import { Link } from 'react-router-dom';

const Footer = () => (
  <footer
    style={{
      padding: '20px 24px 12px',
      textAlign: 'center',
      fontSize: 12,
      color: 'var(--text-muted)',
      borderTop: '1px solid var(--border-subtle)',
      marginTop: 32,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 10,
      flexWrap: 'wrap',
    }}
  >
    <span>© {new Date().getFullYear()} Meu Financeiro</span>
    <span aria-hidden="true">·</span>
    <Link to="/termos" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>
      Termos de Uso
    </Link>
    <span aria-hidden="true">·</span>
    <Link to="/privacidade" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>
      Privacidade
    </Link>
  </footer>
);

export default Footer;
