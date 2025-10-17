'use client';

import { forwardRef, useState, ReactNode } from 'react';
import { Eye, EyeOff, ChevronDown, Check, X, AlertCircle } from 'lucide-react';

// Base input props
interface BaseInputProps {
  label?: string;
  error?: string;
  helper?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  id?: string;
}

// Text Input Component
interface TextInputProps extends BaseInputProps {
  type?: 'text' | 'email' | 'tel' | 'url' | 'search';
  placeholder?: string;
  value?: string;
  onChange?: (value: string) => void;
  onBlur?: () => void;
  onFocus?: () => void;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  autoComplete?: string;
  inputMode?: 'text' | 'email' | 'tel' | 'url' | 'numeric' | 'decimal' | 'search';
}

export const TextInput = forwardRef<HTMLInputElement, TextInputProps>(
  ({
    label,
    error,
    helper,
    required,
    disabled,
    className = '',
    type = 'text',
    placeholder,
    value,
    onChange,
    onBlur,
    onFocus,
    leftIcon,
    rightIcon,
    autoComplete,
    inputMode,
    id,
    ...props
  }, ref) => {
    const [isFocused, setIsFocused] = useState(false);
    const inputId = id || `input-${Math.random().toString(36).substr(2, 9)}`;

    const handleFocus = () => {
      setIsFocused(true);
      onFocus?.();
    };

    const handleBlur = () => {
      setIsFocused(false);
      onBlur?.();
    };

    return (
      <div className={`space-y-2 ${className}`}>
        {label && (
          <label htmlFor={inputId} className="block text-sm font-medium text-gray-700">
            {label}
            {required && <span className="text-error-500 ml-1">*</span>}
          </label>
        )}
        
        <div className="relative">
          {leftIcon && (
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <div className="h-5 w-5 text-gray-400">{leftIcon}</div>
            </div>
          )}
          
          <input
            ref={ref}
            id={inputId}
            type={type}
            inputMode={inputMode}
            autoComplete={autoComplete}
            placeholder={placeholder}
            value={value}
            onChange={(e) => onChange?.(e.target.value)}
            onFocus={handleFocus}
            onBlur={handleBlur}
            disabled={disabled}
            required={required}
            className={`
              block w-full rounded-lg border px-4 py-3 text-base
              ${leftIcon ? 'pl-10' : ''}
              ${rightIcon ? 'pr-10' : ''}
              ${error 
                ? 'border-error-300 focus:border-error-500 focus:ring-error-500' 
                : isFocused 
                  ? 'border-primary-500 ring-2 ring-primary-500/20' 
                  : 'border-gray-300 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20'
              }
              ${disabled ? 'bg-gray-50 text-gray-500 cursor-not-allowed' : 'bg-white'}
              transition-all duration-200 touch-manipulation
              placeholder:text-gray-400
              focus:outline-none
            `}
            {...props}
          />
          
          {rightIcon && (
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
              <div className="h-5 w-5 text-gray-400">{rightIcon}</div>
            </div>
          )}
        </div>
        
        {(error || helper) && (
          <div className="flex items-start space-x-1">
            {error && <AlertCircle className="h-4 w-4 text-error-500 mt-0.5 flex-shrink-0" />}
            <p className={`text-sm ${error ? 'text-error-600' : 'text-gray-500'}`}>
              {error || helper}
            </p>
          </div>
        )}
      </div>
    );
  }
);

TextInput.displayName = 'TextInput';

// Password Input Component
interface PasswordInputProps extends BaseInputProps {
  value?: string;
  onChange?: (value: string) => void;
  onBlur?: () => void;
  onFocus?: () => void;
  placeholder?: string;
  autoComplete?: string;
}

export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  ({ placeholder = 'Enter password', autoComplete = 'current-password', ...props }, ref) => {
    const [showPassword, setShowPassword] = useState(false);

    return (
      <TextInput
        ref={ref}
        type={showPassword ? 'text' : 'password'}
        placeholder={placeholder}
        autoComplete={autoComplete}
        inputMode="text"
        rightIcon={
          <button
            type="button"
            className="touch-target"
            onClick={() => setShowPassword(!showPassword)}
            tabIndex={-1}
          >
            {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
          </button>
        }
        {...props}
      />
    );
  }
);

PasswordInput.displayName = 'PasswordInput';

// Number Input Component
interface NumberInputProps extends BaseInputProps {
  value?: number;
  onChange?: (value: number | undefined) => void;
  onBlur?: () => void;
  onFocus?: () => void;
  placeholder?: string;
  min?: number;
  max?: number;
  step?: number;
}

export const NumberInput = forwardRef<HTMLInputElement, NumberInputProps>(
  ({ value, onChange, min, max, step = 1, ...props }, ref) => {
    const handleChange = (stringValue: string) => {
      if (stringValue === '') {
        onChange?.(undefined);
        return;
      }
      
      const numValue = parseFloat(stringValue);
      if (!isNaN(numValue)) {
        onChange?.(numValue);
      }
    };

    return (
      <TextInput
        ref={ref}
        type="number"
        inputMode="decimal"
        value={value?.toString() || ''}
        onChange={handleChange}
        min={min}
        max={max}
        step={step}
        {...props}
      />
    );
  }
);

NumberInput.displayName = 'NumberInput';

// Select Component
interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface SelectProps extends BaseInputProps {
  options: SelectOption[];
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  searchable?: boolean;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ options, value, onChange, placeholder, searchable, ...props }, ref) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    
    const filteredOptions = searchable 
      ? options.filter(option => 
          option.label.toLowerCase().includes(searchTerm.toLowerCase())
        )
      : options;

    const selectedOption = options.find(option => option.value === value);

    if (searchable) {
      // Custom searchable select (mobile-optimized)
      return (
        <div className={`space-y-2 ${props.className || ''}`}>
          {props.label && (
            <label className="block text-sm font-medium text-gray-700">
              {props.label}
              {props.required && <span className="text-error-500 ml-1">*</span>}
            </label>
          )}
          
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              disabled={props.disabled}
              className={`
                block w-full rounded-lg border px-4 py-3 text-base text-left
                ${props.error 
                  ? 'border-error-300 focus:border-error-500 focus:ring-error-500' 
                  : 'border-gray-300 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20'
                }
                ${props.disabled ? 'bg-gray-50 text-gray-500 cursor-not-allowed' : 'bg-white'}
                transition-all duration-200 touch-manipulation
                focus:outline-none
              `}
            >
              <div className="flex items-center justify-between">
                <span className={selectedOption ? 'text-gray-900' : 'text-gray-400'}>
                  {selectedOption?.label || placeholder || 'Select an option'}
                </span>
                <ChevronDown className={`h-5 w-5 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
              </div>
            </button>
            
            {isOpen && (
              <div className="absolute z-50 mt-1 w-full bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-hidden">
                {searchable && (
                  <div className="p-2 border-b border-gray-200">
                    <input
                      type="text"
                      placeholder="Search options..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:border-primary-500"
                      autoFocus
                    />
                  </div>
                )}
                
                <div className="max-h-48 overflow-y-auto">
                  {filteredOptions.length === 0 ? (
                    <div className="px-4 py-3 text-sm text-gray-500">No options found</div>
                  ) : (
                    filteredOptions.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => {
                          onChange?.(option.value);
                          setIsOpen(false);
                          setSearchTerm('');
                        }}
                        disabled={option.disabled}
                        className={`
                          w-full px-4 py-3 text-left text-sm touch-target
                          ${option.value === value ? 'bg-primary-50 text-primary-600' : 'text-gray-900'}
                          ${option.disabled ? 'text-gray-400 cursor-not-allowed' : 'hover:bg-gray-50'}
                          transition-colors
                        `}
                      >
                        <div className="flex items-center justify-between">
                          {option.label}
                          {option.value === value && <Check className="h-4 w-4" />}
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
          
          {(props.error || props.helper) && (
            <div className="flex items-start space-x-1">
              {props.error && <AlertCircle className="h-4 w-4 text-error-500 mt-0.5 flex-shrink-0" />}
              <p className={`text-sm ${props.error ? 'text-error-600' : 'text-gray-500'}`}>
                {props.error || props.helper}
              </p>
            </div>
          )}
        </div>
      );
    }

    // Native select for better mobile experience
    return (
      <div className={`space-y-2 ${props.className || ''}`}>
        {props.label && (
          <label htmlFor={props.id} className="block text-sm font-medium text-gray-700">
            {props.label}
            {props.required && <span className="text-error-500 ml-1">*</span>}
          </label>
        )}
        
        <div className="relative">
          <select
            ref={ref}
            id={props.id}
            value={value || ''}
            onChange={(e) => onChange?.(e.target.value)}
            disabled={props.disabled}
            required={props.required}
            className={`
              block w-full rounded-lg border px-4 py-3 text-base
              ${props.error 
                ? 'border-error-300 focus:border-error-500 focus:ring-error-500' 
                : 'border-gray-300 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20'
              }
              ${props.disabled ? 'bg-gray-50 text-gray-500 cursor-not-allowed' : 'bg-white'}
              transition-all duration-200 touch-manipulation
              focus:outline-none
              appearance-none
            `}
          >
            {placeholder && (
              <option value="" disabled>
                {placeholder}
              </option>
            )}
            {options.map((option) => (
              <option key={option.value} value={option.value} disabled={option.disabled}>
                {option.label}
              </option>
            ))}
          </select>
          
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
            <ChevronDown className="h-5 w-5 text-gray-400" />
          </div>
        </div>
        
        {(props.error || props.helper) && (
          <div className="flex items-start space-x-1">
            {props.error && <AlertCircle className="h-4 w-4 text-error-500 mt-0.5 flex-shrink-0" />}
            <p className={`text-sm ${props.error ? 'text-error-600' : 'text-gray-500'}`}>
              {props.error || props.helper}
            </p>
          </div>
        )}
      </div>
    );
  }
);

Select.displayName = 'Select';

// Textarea Component
interface TextareaProps extends BaseInputProps {
  value?: string;
  onChange?: (value: string) => void;
  onBlur?: () => void;
  onFocus?: () => void;
  placeholder?: string;
  rows?: number;
  autoResize?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({
    value,
    onChange,
    onBlur,
    onFocus,
    placeholder,
    rows = 4,
    autoResize,
    ...props
  }, ref) => {
    const [isFocused, setIsFocused] = useState(false);
    const inputId = props.id || `textarea-${Math.random().toString(36).substr(2, 9)}`;

    const handleFocus = () => {
      setIsFocused(true);
      onFocus?.();
    };

    const handleBlur = () => {
      setIsFocused(false);
      onBlur?.();
    };

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      onChange?.(e.target.value);
      
      if (autoResize) {
        e.target.style.height = 'auto';
        e.target.style.height = `${e.target.scrollHeight}px`;
      }
    };

    return (
      <div className={`space-y-2 ${props.className || ''}`}>
        {props.label && (
          <label htmlFor={inputId} className="block text-sm font-medium text-gray-700">
            {props.label}
            {props.required && <span className="text-error-500 ml-1">*</span>}
          </label>
        )}
        
        <textarea
          ref={ref}
          id={inputId}
          placeholder={placeholder}
          value={value}
          onChange={handleChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          disabled={props.disabled}
          required={props.required}
          rows={rows}
          className={`
            block w-full rounded-lg border px-4 py-3 text-base
            ${props.error 
              ? 'border-error-300 focus:border-error-500 focus:ring-error-500' 
              : isFocused 
                ? 'border-primary-500 ring-2 ring-primary-500/20' 
                : 'border-gray-300 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20'
            }
            ${props.disabled ? 'bg-gray-50 text-gray-500 cursor-not-allowed' : 'bg-white'}
            transition-all duration-200 touch-manipulation
            placeholder:text-gray-400
            focus:outline-none
            resize-none
          `}
        />
        
        {(props.error || props.helper) && (
          <div className="flex items-start space-x-1">
            {props.error && <AlertCircle className="h-4 w-4 text-error-500 mt-0.5 flex-shrink-0" />}
            <p className={`text-sm ${props.error ? 'text-error-600' : 'text-gray-500'}`}>
              {props.error || props.helper}
            </p>
          </div>
        )}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';

// Checkbox Component
interface CheckboxProps {
  label?: string;
  description?: string;
  checked?: boolean;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
  required?: boolean;
  className?: string;
  id?: string;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, description, checked, onChange, disabled, required, className = '', id, ...props }, ref) => {
    const inputId = id || `checkbox-${Math.random().toString(36).substr(2, 9)}`;

    return (
      <div className={`flex items-start space-x-3 ${className}`}>
        <div className="flex items-center h-6">
          <input
            ref={ref}
            id={inputId}
            type="checkbox"
            checked={checked}
            onChange={(e) => onChange?.(e.target.checked)}
            disabled={disabled}
            required={required}
            className={`
              h-5 w-5 rounded border-2 border-gray-300
              ${checked ? 'bg-primary-600 border-primary-600' : 'bg-white'}
              ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}
              focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500
              transition-colors duration-200
              touch-manipulation
            `}
            {...props}
          />
        </div>
        
        {(label || description) && (
          <div className="flex-1">
            {label && (
              <label htmlFor={inputId} className="block text-sm font-medium text-gray-700 cursor-pointer">
                {label}
                {required && <span className="text-error-500 ml-1">*</span>}
              </label>
            )}
            {description && (
              <p className="text-sm text-gray-500 mt-1">{description}</p>
            )}
          </div>
        )}
      </div>
    );
  }
);

Checkbox.displayName = 'Checkbox';

// Button Component
interface ButtonProps {
  children: ReactNode;
  type?: 'button' | 'submit' | 'reset';
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  onClick?: () => void;
  className?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({
    children,
    type = 'button',
    variant = 'primary',
    size = 'md',
    disabled,
    loading,
    fullWidth,
    onClick,
    className = '',
    leftIcon,
    rightIcon,
    ...props
  }, ref) => {
    const baseClasses = `
      inline-flex items-center justify-center font-medium rounded-lg
      transition-all duration-200 touch-manipulation
      focus:outline-none focus:ring-2 focus:ring-offset-2
      disabled:cursor-not-allowed disabled:opacity-50
      active:scale-98
      ${fullWidth ? 'w-full' : ''}
    `;

    const sizeClasses = {
      sm: 'px-3 py-2 text-sm min-h-[40px]',
      md: 'px-4 py-3 text-base min-h-[48px]',
      lg: 'px-6 py-4 text-lg min-h-[56px]',
    };

    const variantClasses = {
      primary: 'bg-primary-600 text-white hover:bg-primary-700 focus:ring-primary-500 active:bg-primary-800',
      secondary: 'bg-gray-600 text-white hover:bg-gray-700 focus:ring-gray-500 active:bg-gray-800',
      outline: 'border-2 border-primary-600 text-primary-600 hover:bg-primary-50 focus:ring-primary-500 active:bg-primary-100',
      ghost: 'text-primary-600 hover:bg-primary-50 focus:ring-primary-500 active:bg-primary-100',
      danger: 'bg-error-600 text-white hover:bg-error-700 focus:ring-error-500 active:bg-error-800',
    };

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || loading}
        onClick={onClick}
        className={`${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${className}`}
        {...props}
      >
        {loading && (
          <div className="loading-spinner mr-2" />
        )}
        {!loading && leftIcon && (
          <div className="mr-2">{leftIcon}</div>
        )}
        {children}
        {!loading && rightIcon && (
          <div className="ml-2">{rightIcon}</div>
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';

export default {
  TextInput,
  PasswordInput,
  NumberInput,
  Select,
  Textarea,
  Checkbox,
  Button,
};