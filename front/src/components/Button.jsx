import { motion } from 'framer-motion'

const Button = ({ 
  children, 
  variant = 'primary', 
  onClick, 
  className = '',
  href,
  ...props 
}) => {
  const baseStyles = 'inline-flex items-center justify-center px-6 py-3 font-semibold rounded transition-all duration-300'
  
  const variants = {
    primary: 'bg-primary text-white hover:bg-primary-600 shadow-brand-md hover:shadow-brand-lg',
    secondary: 'bg-transparent text-primary border-2 border-primary hover:bg-primary hover:text-white',
    accent: 'bg-accent text-white hover:bg-accent-600 shadow-brand-md hover:shadow-brand-lg',
  }

  const combinedClassName = `${baseStyles} ${variants[variant]} ${className}`

  if (href) {
    return (
      <motion.a
        href={href}
        className={combinedClassName}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        {...props}
      >
        {children}
      </motion.a>
    )
  }

  return (
    <motion.button
      onClick={onClick}
      className={combinedClassName}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      {...props}
    >
      {children}
    </motion.button>
  )
}

export default Button
