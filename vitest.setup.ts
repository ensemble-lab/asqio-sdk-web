import '@testing-library/jest-dom/vitest';

// jsdom にない関数
URL.createObjectURL = () => 'blob:preview';
URL.revokeObjectURL = () => {};
