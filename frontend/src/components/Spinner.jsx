export default function Spinner({ size = 'md' }) {
  const dimension = size === 'sm' ? 'h-4 w-4' : size === 'md' ? 'h-10 w-10' : 'h-16 w-16';
  return (
    <div className="flex items-center justify-center py-20">
      <div className={`${dimension} relative`}>
        <div className={`${dimension} rounded-full border-4 border-gray-100`} />
        <div className={`${dimension} rounded-full absolute inset-0`}
          style={{
            border: '4px solid transparent',
            borderTopColor: '#3b82f6',
            borderRightColor: '#8b5cf6',
            animation: 'spin 0.8s linear infinite',
          }}
        />
      </div>
    </div>
  );
}
