import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { FiGitMerge } from 'react-icons/fi';
import { CgFileDocument, CgMenuLeft } from 'react-icons/cg';
import { LuLogOut } from 'react-icons/lu';
import useFlows from '../hooks/useFlows';
import useGroups from '../hooks/useGroups';
import Menu from '../components/workspace/Menu';
import { useAuth } from '../context/AuthContext';

const Workspace = () => {
  const { flows, addFlow, deleteFlow, updateFlow, clearGroupInFlows } = useFlows();
  const { groups, addGroup, changeColor, deleteGroup, renameGroup, error: groupsError } = useGroups();
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleSignOut = async () => {
    await signOut();
    navigate('/login', { replace: true });
  };

  const pageTitle = location.pathname.includes('/documentation')
    ? 'Documentation'
    : location.pathname.includes('/workspace/group/')
      ? 'Workspace'
      : 'Dashboard';
  const accountLabel = user?.name || user?.email || 'Account';
  const accountInitial = accountLabel.charAt(0).toUpperCase();

  return (
    <div className='min-h-screen bg-white text-gray-900'>
      {groupsError?.message && (
        <div role='status' className='fixed bottom-5 right-5 z-50 max-w-sm rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 shadow-lg'>
          {groupsError.message}
        </div>
      )}

      {sidebarOpen && (
        <aside id='workspace-sidebar' className='fixed inset-y-0 left-0 z-30 flex w-64 flex-col border-r border-gray-200 bg-[#fafafa]'>
          <div className='flex h-16 shrink-0 items-center px-4'>
            <NavLink to='/workspace/all' className='flex items-center gap-2 text-gray-900'>
              <FiGitMerge className='text-lg' />
              <span className='font-bold'>FlowLite</span>
            </NavLink>
          </div>

          <div className='min-h-0 flex-1 overflow-y-auto'>
            <Menu groups={groups} addGroup={addGroup} changeColor={changeColor} deleteGroup={deleteGroup} clearGroupInFlows={clearGroupInFlows} />
          </div>

          <div className='shrink-0 px-2 pb-2'>
            <NavLink to='/workspace/documentation' className='flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-gray-700 transition hover:bg-gray-100 [&.active]:bg-gray-100'>
              <CgFileDocument className='text-base' /> Documentation
            </NavLink>

            <div className='relative mt-1'>
              {accountMenuOpen && (
                <div className='absolute bottom-full left-0 right-0 mb-2 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg'>
                  <div className='flex items-center gap-3 p-3'>
                    <div className='flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-100 text-sm font-medium text-gray-700'>{accountInitial}</div>
                    <div className='min-w-0'>
                      <div className='truncate text-sm font-semibold'>{accountLabel}</div>
                      {user?.email && <div className='truncate text-xs text-gray-500'>{user.email}</div>}
                    </div>
                  </div>
                  <div className='border-t border-gray-100 p-1'>
                    <button type='button' onClick={handleSignOut} className='flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-gray-700 transition hover:bg-gray-100'>
                      <LuLogOut /> Log out
                    </button>
                  </div>
                </div>
              )}
              <button type='button' onClick={() => setAccountMenuOpen((open) => !open)} aria-expanded={accountMenuOpen} className='flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left transition hover:bg-gray-100'>
                <span className='flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-200 text-xs font-medium text-gray-700'>{accountInitial}</span>
                <span className='min-w-0 flex-1 truncate text-sm font-medium'>{accountLabel}</span>
                <span aria-hidden='true' className='text-gray-500'>{accountMenuOpen ? '⌃' : '⌄'}</span>
              </button>
            </div>
          </div>
        </aside>
      )}

      <main className={`min-h-screen transition-[padding] duration-200 ${sidebarOpen ? 'pl-64' : 'pl-0'}`}>
        <header className='sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-gray-200 bg-white px-6'>
          <button
            type='button'
            onClick={() => setSidebarOpen((open) => !open)}
            aria-label={sidebarOpen ? 'Hide sidebar' : 'Show sidebar'}
            aria-expanded={sidebarOpen}
            aria-controls='workspace-sidebar'
            title={sidebarOpen ? 'Hide sidebar' : 'Show sidebar'}
            className='rounded-md p-1.5 text-gray-700 transition hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500'
          >
            <CgMenuLeft className='text-lg' />
          </button>
          <span className='text-sm font-medium text-gray-900'>{pageTitle}</span>
        </header>
        <div className='px-6 py-6'>
          <Outlet context={{ flows, addFlow, deleteFlow, groups, updateFlow, renameGroup, deleteGroup, clearGroupInFlows }} />
        </div>
      </main>
    </div>
  );
};

export default Workspace;
