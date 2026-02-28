import { motion } from 'framer-motion'

const Card = ({ 
  children, 
  className = '',
  hover = true,
  ...props 
}) => {
  const baseStyles = 'bg-white rounded-lg shadow-brand-sm p-6 transition-all duration-300'
  const hoverStyles = hover ? 'hover:shadow-brand-md hover:-translate-y-1' : ''
  
  return (
    <motion.div
      className={`${baseStyles} ${hoverStyles} ${className}`}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      {...props}
    >
      {children}
    </motion.div>
  )
}

export default Card
