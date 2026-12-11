import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import useFlows from '../hooks/useFlows';
import Menu from '../components/workspace/Menu';
import useGroups from '../hooks/useGroups';
import { PiDatabase } from 'react-icons/pi';
import { FiGitMerge } from 'react-icons/fi';
import { CgFileDocument } from 'react-icons/cg';
import { LuLogOut } from 'react-icons/lu';
import { useAuth } from '../context/AuthContext';

const Workspace = () => {
  const { flows, addFlow, deleteFlow, updateFlow, clearGroupInFlows } = useFlows();
  const { groups, addGroup, changeColor, deleteGroup, error: groupsError } = useGroups();
  const { user, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const isDocumentationPage = location.pathname.includes('documentation');

  const handleSignOut = async () => {
    await signOut();
    navigate('/login', { replace: true });
  };

  return (
    <div className="flex min-h-svh w-full bg-white">
      {groupsError?.message && <div className="absolute bottom-6 right-6 z-20 rounded-md border border-red-400 bg-red-100 px-6 py-2 text-sm font-medium shadow-lg">{groupsError.message}</div>}
      {!isDocumentationPage && <div className="fixed right-6 top-6 z-10 flex items-center gap-2 rounded border border-gray-300 bg-gray-50 p-3 text-xs"><PiDatabase /> Please note that this version uses <strong>Node.js</strong> as a backend.</div>}

      <div className="fixed inset-y-0 left-0 w-60 border-r bg-gray-50">
        <nav className="flex h-full min-h-0 flex-col overflow-y-auto">
          <div className="p-6 pb-2"><NavLink to="/landing"><div className="flex items-center gap-2"><FiGitMerge /><span className="font-bold">FlowLite</span></div></NavLink></div>
          <Menu groups={groups} addGroup={addGroup} changeColor={changeColor} deleteGroup={deleteGroup} clearGroupInFlows={clearGroupInFlows} />
          <div className="mt-auto px-6">
            <NavLink className="flex items-center gap-2 rounded-md px-2 py-1 text-sm font-semibold hover:bg-gray-100 [&.active]:bg-gray-100" to="documentation"><CgFileDocument /> Documentation</NavLink>
          </div>
          <div className="p-6">
            <div className="rounded-xl border bg-white p-4"><div className="space-y-1.5"><div className="text-sm font-semibold tracking-tight">Support</div><div className="text-xs">We are here to help. Email us at <strong>hello@uiroom.pro</strong> if you need any help.</div></div></div>
          </div>
        </nav>
      </div>

      <main className="min-h-svh flex-1 pl-60">
        <div className="mx-auto flex h-full max-w-7xl flex-col justify-between p-12">
          <div className="mb-6 flex items-center justify-end gap-3 text-xs text-gray-600">
            <span>{user?.name || user?.email}</span>
            <button onClick={handleSignOut} className="inline-flex items-center gap-1 rounded border border-gray-300 bg-white px-3 py-1.5 font-medium hover:bg-gray-100"><LuLogOut /> Sign out</button>
          </div>
          <Outlet context={{ flows, addFlow, deleteFlow, groups, updateFlow }} />
        </div>
      </main>
    </div>
  );
};

export default Workspace;
