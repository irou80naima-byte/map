import { NavLink } from 'react-router-dom';
import { CgMenuLeft } from 'react-icons/cg';
import Groups from './Groups';

const Menu = ({ groups, addGroup, changeColor, deleteGroup, clearGroupInFlows }) => (
  <div className='flex flex-col gap-6 px-2 py-4 text-sm'>
    <section>
      <div className='px-3 pb-2 text-xs font-medium text-gray-500'>Flows</div>
      <NavLink to='all' className={({ isActive }) => `flex items-center gap-2 rounded-lg px-3 py-2 transition hover:bg-gray-100 ${isActive ? 'bg-gray-100 font-medium text-gray-900' : 'text-gray-700'}`}>
        <CgMenuLeft className='text-base' /> All Flows
      </NavLink>
    </section>
    <Groups groups={groups} addGroup={addGroup} changeColor={changeColor} deleteGroup={deleteGroup} clearGroupInFlows={clearGroupInFlows} />
  </div>
);

export default Menu;
