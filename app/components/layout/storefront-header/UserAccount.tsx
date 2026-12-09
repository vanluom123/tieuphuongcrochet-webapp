import { App, Button, MenuProps, Dropdown, Avatar } from "antd";
import { useState, useMemo } from "react";
import {
  UserOutlined,
  LogoutOutlined,
  DashboardOutlined,
  LoginOutlined,
  UserAddOutlined,
  StarOutlined,
} from "@ant-design/icons";
import { signOut, useSession } from "next-auth/react";
import { ROUTE_PATH, USER_ROLES } from "@/app/lib/constants";
import { useRouter } from "next/navigation";
import { useAuthModal } from "@/app/context/AuthModalProvider";
import { useTranslations } from "next-intl";
import "@/app/ui/navigation.scss";
import PremiumCrown from "@/app/components/features/premium/PremiumCrown";
import PremiumUpgradeModal from "@/app/components/features/premium/PremiumUpgradeModal";

const UserAccount = () => {
  const { modal } = App.useApp();
  const { data: session } = useSession();
  const t = useTranslations("UserAccount");
  const router = useRouter();
  const { openAuth } = useAuthModal();
  const [isPremiumModalOpen, setIsPremiumModalOpen] = useState(false);

  const userAvatar = session?.user?.imageUrl;
  const userId = session?.user?.id;
  const isPremiumUser = session?.user?.role === USER_ROLES.PREMIUM_USER;

  const items = useMemo<MenuProps["items"]>(() => [
    {
      key: "user_profile",
      label: t("profile"),
      icon: <UserOutlined />,
      onClick: () => {
        router.push(`${ROUTE_PATH.PROFILE}/${userId}`);
      },
    },
    ...(session?.user?.role === USER_ROLES.ADMIN
      ? [
          {
            key: "dashboard",
            label: t("dashboard"),
            icon: <DashboardOutlined />,
            onClick: () => {
              router.push(ROUTE_PATH.DASHBOARD);
            },
          },
        ]
      : []),
    ...(session?.user?.role === USER_ROLES.USER
      ? [
          {
            key: "upgrade_premium",
            label: t("upgrade_premium") || "Upgrade Premium",
            icon: <StarOutlined className="upgrade-premium-icon" />,
            onClick: () => {
              setIsPremiumModalOpen(true);
            },
          },
        ]
      : []),
    {
      key: "logout",
      label: t("logout"),
      icon: <LogoutOutlined />,
      onClick: () => {
        modal.confirm({
          title: t("logout_confirm"),
          onOk: () => {
            signOut({ callbackUrl: ROUTE_PATH.HOME });
          },
        });
      },
    },
  ], [userId, t, router, setIsPremiumModalOpen, modal]);

  const loginMenu = useMemo(() => [
    {
      key: "login",
      label: t("sign_in"),
      icon: <LoginOutlined />,
      onClick: () => {
        openAuth("login");
      },
    },
    {
      key: "register",
      label: t("register"),
      icon: <UserAddOutlined />,
      onClick: () => {
        openAuth("register");
      },
    },
  ], [t, openAuth]);

  return (
    <>
      <span className="user-menu">
        <Dropdown
          arrow
          menu={{ items: session?.user?.email ? items : loginMenu }}
        >
          <Button
              shape="circle"
              className="user-menu-icon"
              icon={
                  <span className={`user-avatar-container ${isPremiumUser ? 'premium-avatar' : ''}`}>
                    {userAvatar ? (
                    <Avatar src={userAvatar} size={32} />
                    ) : (
                    <Avatar
                        className="default-user-avatar"
                        icon={<UserOutlined />}
                        size={32}
                    />
                    )}
                    {isPremiumUser && <PremiumCrown />}
                  </span>
            }
          />
        </Dropdown>
      </span>
      <PremiumUpgradeModal 
        open={isPremiumModalOpen} 
        onClose={() => setIsPremiumModalOpen(false)} 
      />
    </>
  );
};

export default UserAccount;
