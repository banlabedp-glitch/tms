"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import{usePathname} from "next/navigation";
import ReassignModal from "../components/ReassignModal";

export default function ProtectedLayout({ children }: any) {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isReassignOpen, setIsReassignOpen] = useState(false);
  const [taskId, setTaskId] = useState<number | null>(null);
  const [currentAssigneeId, setCurrentAssigneeId] = useState<number | null>(null);
  const [showMenu, setShowMenu] = useState(false);
  
  const pathname = usePathname();

  useEffect(() => {
    const parts = pathname.split("/");
    const id = parts[parts.length - 1];

    if (!isNaN(Number(id))) {
      setTaskId(Number(id));
    } else {
      setTaskId(null);
      setIsReassignOpen(false);
    }
  }, [pathname]);


useEffect(() => {
    function handleClickOutside() {
      setShowMenu(false);
    }

    window.addEventListener("click", handleClickOutside);

    return () => {
      window.removeEventListener("click", handleClickOutside);
    };
},
[]);


  useEffect(() => {
  if (taskId !== null) {
    fetch(`/api/task/detail?taskId=${taskId}`)
      .then((res) => res.json())
      .then((data) => {
        setCurrentAssigneeId(data.task?.AssigneeUserId);
      })
      .catch((err) => {
        console.error("Error fetching task:", err);
      });
  }
}, [taskId]);

  const isTaskPage = 
  pathname.startsWith("/tasks/")&&
  !pathname.includes("/tasks/create");
  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("user");

      // ✅ If no user → redirect
      if (!storedUser || storedUser === "undefined") {
        localStorage.removeItem("user");
        window.location.replace("/login");
        return;
      }

      // ✅ Parse safely
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);

    } catch (err) {
      localStorage.removeItem("user");
      window.location.replace("/login");
    } finally {
      setLoading(false);
    }
  }, []);

  // ✅ LOGOUT FUNCTION
  function logout() {
    localStorage.removeItem("user");
    window.location.replace("/login");
  }

  // ✅ WAIT UNTIL CHECK COMPLETE
  
if (loading) return <div>Loading...</div>;
  if (!user) return null;

  return (
    <div>

      {/* ✅ HEADER */}
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        padding: "10px 20px",
        background: "#fde6e1cc",
        //background: "linear-gradient(90deg, #be4f53, #fde6e1cc, #fde6e1cc)",
        //*background: "#222",*/
        color: "#4a6fa5",
        fontWeight: "bold",
        alignItems: "center"
       }}>
        <div className="logo-container">
          <img src="/logo.png" className="logo-img" />
        </div>
        
        {/* RIGHT */}
        <div className="header-title">
          TASK MANAGEMENT SYSTEM
        </div>
        
      </div>
      {/* ✅ USER STRIP */}
          {/* ✅ TOP NAV BAR */}

      <div className="topbar">
        {/* LEFT SIDE NAVIGATION */}
        <div className="topbar-left">
          <a href="/dashboard">Dashboard</a>
		  <span> | </span>
		  <a href="/manager-dashboard"> Manager's Dashboard</a>
		  {/*<span>|</span>
          <a href="/tasks">Tasks</a>*/}
          <span>|</span>
          {user?.roleId === 1 && (
          <a href="/users/create">Create User</a>)}
        </div>
        
        {/* RIGHT SIDE USER INFO */}

<div className="topbar-right">
  <div
    className="user-dropdown"
    onClick={(e) => {
      e.stopPropagation();
      setShowMenu(!showMenu);
    }}
  >
    👤 {user.userName} ▼

    {showMenu && (
      <div className="dropdown-menu">

        {/* ✅ COMMON OPTION */}
        <div 
          className="dropdown-item"
          onClick={() => window.location.href = "/change-password"}
        >
          🔑 Change Password
        </div>

        {/* ✅ ADMIN ONLY OPTIONS */}
        {user.role === "admin" && (
          <>
            <div 
              className="dropdown-item"
              onClick={() => window.location.href = "/users"}
            >
              👥 Manage Users
            </div>

            <div 
              className="dropdown-item"
              onClick={() => window.location.href = "/settings"}
            >⚙️ Settings
            </div>
          </>
        )}
        {/* ✅ LOGOUT */}
        <div
          className="dropdown-item"
          onClick={() => {
            localStorage.clear();
            window.location.href = "/";
          }}
        >
          🚪 Logout
        </div>

      </div>
    )}
  </div>
</div>




      </div>

      {/* ✅ CONTENT */}
      <div>
        {children}
      </div>

      {/* ✅ MODAL (CORRECT) */}
      {taskId !== null && (
        <ReassignModal
          isOpen={isReassignOpen}
          onClose={() => setIsReassignOpen(false)}
          taskId={taskId}
          currentAssigneeId={currentAssigneeId}
         onSuccess={() => window.location.reload()}
        />
      )}

    </div>
  );
}


      {/* ✅ STYLES */}
      <style jsx>{`
        .app {
            min-height: 100vh;
            background: linear-gradient(135deg, #0f2027, #2c5364);
            color: white;
          }

        .navbar {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 12px 20px;
            background: linear-gradient(90deg, #0f2027, #203a43);
            color: white;
            backdrop-filter: blur(10px);
          }

        .navLeft {
            display: flex;
            align-items: center;
            gap: 15px;
          }
          
        .navLeft a {
            color: white;
            text-decoration: none;
          }
        .logo {
            font-weight: bold;
            fong-size: 18px;
          }

        
        /* RIGHT SIDE */
        .navRight {
            display: flex;
            align-items: center;
            gap: 12px;
          }
          
          /* ✅ NEW TASK BUTTON */
        .newTaskBtn {
            background: #28a745;
            color: white;
            padding: 6px 12px;
            border-radius: 6px;
            text-decoration: none;
          }

        .newTaskBtn:hover {
            background: #218838;
          }

        .menu a {
          margin-right: 15px;
          color: white;
          text-decoration: none;
          font-weight: 500;
        }

        .menu a:hover {
          text-decoration: underline;
        }

        .right {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        
        /* LOGOUT */
        .logoutBtn {
          background: #dc3545;
          color: white;
          border: none;
          padding: 6px 12px;
          border-radius: 6px;
          cursor: pointer;
        }

        button {
          padding: 6px 12px;
          border: none;
          border-radius: 6px;
          background: #e63946;
          color: white;
          cursor: pointer;
        }

        button:hover {
          background: #c62828;
        }

        .content {
          padding: 20px;
        }
      `}</style>