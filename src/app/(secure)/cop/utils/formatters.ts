export const formatRegionName = (region: string): string => {
  // Handle special case for all_regions
  if (region === 'all_regions') return 'All Regions';

  // Split by underscore if exists, otherwise try to split before capital letters
  const words = region?.includes('_')
    ? region.split('_')
    : region
        ?.replace(/([A-Z])/g, ' $1')
        .trim()
        .split(' ');

  // Capitalize each word and join
  return words?.map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ') ?? '-';
};

export const formatRole = (role: string): { label: string; color: string } => {
  // Role definitions with labels and color schemes
  const roleMap: Record<string, { label: string; color: string }> = {
    user_administrator: {
      label: 'User Administrator',
      color: 'bg-purple-100 text-purple-800 border-purple-200',
    },
    work_coordinator: {
      label: 'Work Coordinator',
      color: 'bg-blue-100 text-blue-800 border-blue-200',
    },
    senior_work_coordinator: {
      label: 'Senior Work Coordinator',
      color: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    },
    logic_coordinator: {
      label: 'Logic Coordinator',
      color: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    },
  };

  // Check if role exists in our map
  if (roleMap[role.toLowerCase()]) {
    return roleMap[role.toLowerCase()];
  }

  // Default formatting for unknown roles
  const words = role.split(/[_-]/).map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase());

  return {
    label: words.join(' '),
    color: 'bg-gray-100 text-gray-800 border-gray-200', // Default color for unknown roles
  };
};

export const formatRoles = (roles: string[] | string | null): string => {
  if (!roles) return '-';

  // Handle single role as string
  if (typeof roles === 'string') {
    return formatRole(roles).label;
  }

  // Handle array of roles
  return roles
    .map(formatRole)
    .sort()
    .map((role) => role.label)
    .join(', ');
};

export const formatDate = (dateString: string | null): string => {
  if (!dateString) return '-';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '-';

  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  const year = date.getFullYear();

  return `${month}/${day}/${year}`;
};

export const formatAccountStatus = (status: string): { label: string; color: string } => {
  // Status definitions with labels and color schemes
  const statusMap: Record<string, { label: string; color: string }> = {
    active: {
      label: 'Active',
      color: 'bg-green-100 text-green-800 border-green-200',
    },
    inactive: {
      label: 'Inactive',
      color: 'bg-gray-100 text-gray-800 border-gray-200',
    },
    suspended: {
      label: 'Suspended',
      color: 'bg-red-100 text-red-800 border-red-200',
    },
    pending: {
      label: 'Pending',
      color: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    },
  };

  // Check if status exists in our map
  if (statusMap[status?.toLowerCase() ?? '']) {
    return statusMap[status?.toLowerCase() ?? ''];
  }

  // Default formatting for unknown status
  return {
    label: status ? status.charAt(0).toUpperCase() + status.slice(1).toLowerCase() : '-',
    color: 'bg-gray-100 text-gray-800 border-gray-200',
  };
};
