// Modern UI Component Library JavaScript
// Handles interactivity for modal, navigation, and form components

// Modal Component
class Modal {
  constructor(modalId) {
    this.modal = document.getElementById(modalId);
    this.openBtn = document.getElementById('openModal');
    this.closeBtn = document.getElementById('closeModal');
    this.confirmBtn = document.getElementById('confirmModal');
    this.cancelBtn = document.getElementById('cancelModal');
    
    this.init();
  }
  
  init() {
    // Open modal
    if (this.openBtn) {
      this.openBtn.addEventListener('click', () => this.open());
    }
    
    // Close modal events
    if (this.closeBtn) {
      this.closeBtn.addEventListener('click', () => this.close());
    }
    
    if (this.cancelBtn) {
      this.cancelBtn.addEventListener('click', () => this.close());
    }
    
    if (this.confirmBtn) {
      this.confirmBtn.addEventListener('click', () => {
        console.log('Modal confirmed!');
        this.close();
      });
    }
    
    // Close on overlay click
    if (this.modal) {
      this.modal.addEventListener('click', (e) => {
        if (e.target === this.modal || e.target.classList.contains('modal__overlay')) {
          this.close();
        }
      });
    }
    
    // Close on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.isOpen()) {
        this.close();
      }
    });
  }
  
  open() {
    if (this.modal) {
      this.modal.classList.add('modal--active');
      document.body.style.overflow = 'hidden'; // Prevent background scrolling
      
      // Focus management
      const firstFocusable = this.modal.querySelector('button, input, select, textarea');
      if (firstFocusable) {
        firstFocusable.focus();
      }
    }
  }
  
  close() {
    if (this.modal) {
      this.modal.classList.remove('modal--active');
      document.body.style.overflow = ''; // Restore scrolling
    }
  }
  
  isOpen() {
    return this.modal && this.modal.classList.contains('modal--active');
  }
}

// Navigation Component
class Navigation {
  constructor() {
    this.nav = document.querySelector('.nav');
    this.toggle = document.getElementById('navToggle');
    this.menu = document.querySelector('.nav__menu');
    
    this.init();
  }
  
  init() {
    if (this.toggle) {
      this.toggle.addEventListener('click', () => this.toggleMenu());
    }
    
    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
      if (this.nav && !this.nav.contains(e.target)) {
        this.closeMenu();
      }
    });
    
    // Handle navigation links
    const navLinks = document.querySelectorAll('.nav__link');
    navLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        // Remove active class from all links
        navLinks.forEach(l => l.classList.remove('nav__link--active'));
        // Add active class to clicked link
        e.target.classList.add('nav__link--active');
        // Close mobile menu
        this.closeMenu();
      });
    });
  }
  
  toggleMenu() {
    if (this.menu) {
      this.menu.classList.toggle('nav__menu--active');
    }
  }
  
  closeMenu() {
    if (this.menu) {
      this.menu.classList.remove('nav__menu--active');
    }
  }
}

// Form Component
class FormHandler {
  constructor() {
    this.init();
  }
  
  init() {
    // Add input validation
    const inputs = document.querySelectorAll('.form-input, .form-textarea');
    inputs.forEach(input => {
      // Add focus/blur effects
      input.addEventListener('focus', () => {
        input.parentElement.classList.add('form-group--focused');
      });
      
      input.addEventListener('blur', () => {
        input.parentElement.classList.remove('form-group--focused');
        this.validateInput(input);
      });
      
      // Real-time validation
      input.addEventListener('input', () => {
        this.validateInput(input);
      });
    });
    
    // Handle form submission
    const forms = document.querySelectorAll('.form-showcase');
    forms.forEach(form => {
      const submitBtn = form.querySelector('.btn--primary');
      if (submitBtn) {
        submitBtn.addEventListener('click', (e) => {
          e.preventDefault();
          this.handleFormSubmit(form);
        });
      }
    });
  }
  
  validateInput(input) {
    let isValid = true;
    let errorMessage = '';
    
    // Email validation
    if (input.type === 'email') {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (input.value && !emailRegex.test(input.value)) {
        isValid = false;
        errorMessage = 'Please enter a valid email address';
      }
    }
    
    // Required field validation
    if (input.hasAttribute('required') && !input.value.trim()) {
      isValid = false;
      errorMessage = 'This field is required';
    }
    
    // Min length validation
    const minLength = input.getAttribute('minlength');
    if (minLength && input.value.length < parseInt(minLength)) {
      isValid = false;
      errorMessage = `Minimum ${minLength} characters required`;
    }
    
    this.updateInputValidation(input, isValid, errorMessage);
  }
  
  updateInputValidation(input, isValid, errorMessage) {
    const formGroup = input.parentElement;
    const existingError = formGroup.querySelector('.form-error');
    
    // Remove existing error
    if (existingError) {
      existingError.remove();
    }
    
    // Update input styling
    input.classList.remove('form-input--valid', 'form-input--invalid');
    
    if (input.value) {
      if (isValid) {
        input.classList.add('form-input--valid');
      } else {
        input.classList.add('form-input--invalid');
        
        // Add error message
        const errorElement = document.createElement('span');
        errorElement.className = 'form-error';
        errorElement.textContent = errorMessage;
        formGroup.appendChild(errorElement);
      }
    }
  }
  
  handleFormSubmit(form) {
    const inputs = form.querySelectorAll('.form-input, .form-textarea');
    let isFormValid = true;
    
    // Validate all inputs
    inputs.forEach(input => {
      this.validateInput(input);
      if (input.classList.contains('form-input--invalid')) {
        isFormValid = false;
      }
    });
    
    if (isFormValid) {
      // Collect form data
      const formData = {};
      inputs.forEach(input => {
        formData[input.id || input.name] = input.value;
      });
      
      console.log('Form submitted successfully:', formData);
      this.showSuccessMessage(form);
    } else {
      console.log('Form validation failed');
      this.showErrorMessage(form);
    }
  }
  
  showSuccessMessage(form) {
    const message = document.createElement('div');
    message.className = 'form-message form-message--success';
    message.textContent = 'Form submitted successfully!';
    
    this.showMessage(form, message);
  }
  
  showErrorMessage(form) {
    const message = document.createElement('div');
    message.className = 'form-message form-message--error';
    message.textContent = 'Please fix the errors and try again.';
    
    this.showMessage(form, message);
  }
  
  showMessage(form, messageElement) {
    // Remove existing messages
    const existingMessage = form.querySelector('.form-message');
    if (existingMessage) {
      existingMessage.remove();
    }
    
    // Add new message
    form.appendChild(messageElement);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
      if (messageElement.parentNode) {
        messageElement.remove();
      }
    }, 5000);
  }
}

// Utility Functions
class Utils {
  // Debounce function for performance optimization
  static debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }
  
  // Check if element is in viewport
  static isInViewport(element) {
    const rect = element.getBoundingClientRect();
    return (
      rect.top >= 0 &&
      rect.left >= 0 &&
      rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
      rect.right <= (window.innerWidth || document.documentElement.clientWidth)
    );
  }
  
  // Smooth scroll to element
  static scrollToElement(element, offset = 0) {
    const targetPosition = element.offsetTop - offset;
    window.scrollTo({
      top: targetPosition,
      behavior: 'smooth'
    });
  }
}

// Initialize components when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  // Initialize modal
  const modal = new Modal('demoModal');
  
  // Initialize navigation
  const navigation = new Navigation();
  
  // Initialize form handler
  const formHandler = new FormHandler();
  
  // Add smooth scrolling for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        Utils.scrollToElement(target, 80);
      }
    });
  });
  
  // Add scroll-based animations (optional enhancement)
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('animate-in');
      }
    });
  }, observerOptions);
  
  // Observe all sections for animation
  document.querySelectorAll('.component-section').forEach(section => {
    observer.observe(section);
  });
  
  console.log('UI Components initialized successfully!');
});

// Add CSS classes for form validation (to be added to styles.css)
const additionalCSS = `
/* Form validation styles */
.form-input--valid {
  border-color: var(--color-success);
}

.form-input--invalid {
  border-color: var(--color-error);
}

.form-error {
  display: block;
  font-size: var(--font-size-xs);
  color: var(--color-error);
  margin-top: var(--spacing-xs);
}

.form-message {
  padding: var(--spacing-md);
  border-radius: var(--radius-md);
  margin-top: var(--spacing-lg);
  font-weight: var(--font-weight-medium);
}

.form-message--success {
  background-color: rgb(16 185 129 / 0.1);
  color: var(--color-success);
  border: 1px solid rgb(16 185 129 / 0.2);
}

.form-message--error {
  background-color: rgb(239 68 68 / 0.1);
  color: var(--color-error);
  border: 1px solid rgb(239 68 68 / 0.2);
}

.form-group--focused .form-label {
  color: var(--color-primary);
}

/* Animation classes */
.animate-in {
  animation: fadeInUp 0.6s ease-out forwards;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
`;

// Dynamically add additional CSS
const styleSheet = document.createElement('style');
styleSheet.textContent = additionalCSS;
document.head.appendChild(styleSheet);
