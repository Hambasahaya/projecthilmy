import Swal from 'sweetalert2';

export const toast = {
  // Success notification
  success: (message, title = 'Sukses') => {
    return Swal.fire({
      icon: 'success',
      title: title,
      text: message,
      toast: true,
      position: 'top-right',
      showConfirmButton: false,
      timer: 3000,
      didOpen: (toast) => {
        toast.addEventListener('mouseenter', Swal.stopTimer);
        toast.addEventListener('mouseleave', Swal.resumeTimer);
      }
    });
  },

  // Error notification
  error: (message, title = 'Gagal') => {
    return Swal.fire({
      icon: 'error',
      title: title,
      text: message,
      toast: true,
      position: 'top-right',
      showConfirmButton: false,
      timer: 4000,
      didOpen: (toast) => {
        toast.addEventListener('mouseenter', Swal.stopTimer);
        toast.addEventListener('mouseleave', Swal.resumeTimer);
      }
    });
  },

  // Warning notification
  warning: (message, title = 'Peringatan') => {
    return Swal.fire({
      icon: 'warning',
      title: title,
      text: message,
      toast: true,
      position: 'top-right',
      showConfirmButton: false,
      timer: 3000,
      didOpen: (toast) => {
        toast.addEventListener('mouseenter', Swal.stopTimer);
        toast.addEventListener('mouseleave', Swal.resumeTimer);
      }
    });
  },

  // Info notification
  info: (message, title = 'Informasi') => {
    return Swal.fire({
      icon: 'info',
      title: title,
      text: message,
      toast: true,
      position: 'top-right',
      showConfirmButton: false,
      timer: 3000,
      didOpen: (toast) => {
        toast.addEventListener('mouseenter', Swal.stopTimer);
        toast.addEventListener('mouseleave', Swal.resumeTimer);
      }
    });
  }
};

export const confirm = {
  // Delete confirmation
  delete: (message = 'Apakah Anda yakin ingin menghapus item ini?') => {
    return Swal.fire({
      icon: 'warning',
      title: 'Konfirmasi Hapus',
      text: message,
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Hapus',
      cancelButtonText: 'Batal'
    });
  },

  // Generic confirmation
  custom: (options = {}) => {
    return Swal.fire({
      icon: options.icon || 'question',
      title: options.title || 'Konfirmasi',
      text: options.message || 'Lanjutkan?',
      showCancelButton: true,
      confirmButtonColor: options.confirmButtonColor || '#3085d6',
      cancelButtonColor: options.cancelButtonColor || '#d33',
      confirmButtonText: options.confirmButtonText || 'Ya',
      cancelButtonText: options.cancelButtonText || 'Batal'
    });
  },

  // Update confirmation
  update: (message = 'Apakah Anda yakin ingin menyimpan perubahan?') => {
    return Swal.fire({
      icon: 'question',
      title: 'Konfirmasi Perubahan',
      text: message,
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Simpan',
      cancelButtonText: 'Batal'
    });
  }
};

export const handleApiError = (error) => {
  const message = error.response?.data?.message || 
                 error.response?.data?.errors?.[Object.keys(error.response.data.errors)[0]]?.[0] ||
                 error.message || 
                 'Terjadi kesalahan';
  
  toast.error(message);
};

export const handleValidationError = (errors) => {
  if (typeof errors === 'object') {
    const errorMessages = Object.entries(errors)
      .map(([field, messages]) => `${field}: ${messages.join(', ')}`)
      .join('\n');
    
    toast.error(errorMessages);
  } else {
    toast.error(errors);
  }
};
