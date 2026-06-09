import React, { useState } from 'react';
import { View, Text, Button, Image, Input, ScrollView, Mask } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import classnames from 'classnames';
import { useAppStore } from '@/store/useAppStore';
import type { FamilyMember } from '@/types';
import styles from './index.module.scss';

interface FormData {
  name: string;
  relation: string;
  phone: string;
  gender: '男' | '女';
  age: string;
}

const defaultFormData: FormData = {
  name: '',
  relation: '',
  phone: '',
  gender: '男',
  age: ''
};

const relationOptions = ['配偶', '子女', '父母', '兄弟姐妹', '其他'];

const FamilyMembersPage: React.FC = () => {
  const router = useRouter();
  const selectMode = router.params.select === 'true';

  const { familyMembers, addFamilyMember, updateFamilyMember, removeFamilyMember } = useAppStore();
  const [showModal, setShowModal] = useState(false);
  const [editingMember, setEditingMember] = useState<FamilyMember | null>(null);
  const [formData, setFormData] = useState<FormData>(defaultFormData);
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);

  React.useEffect(() => {
    if (selectMode) {
      const preSelected = Taro.getStorageSync('preSelectedFamilyMembers');
      if (preSelected && Array.isArray(preSelected)) {
        setSelectedMembers(preSelected);
        Taro.removeStorageSync('preSelectedFamilyMembers');
        console.log('[FamilyMembers] Loaded pre-selected members', { preSelected });
      }
    }
  }, [selectMode]);

  const handleAdd = () => {
    setEditingMember(null);
    setFormData(defaultFormData);
    setShowModal(true);
    console.log('[FamilyMembers] Open add modal');
  };

  const handleEdit = (member: FamilyMember) => {
    setEditingMember(member);
    setFormData({
      name: member.name,
      relation: member.relation,
      phone: member.phone,
      gender: member.gender,
      age: member.age.toString()
    });
    setShowModal(true);
    console.log('[FamilyMembers] Open edit modal', { memberId: member.id });
  };

  const handleDelete = (member: FamilyMember) => {
    Taro.showModal({
      title: '确认删除',
      content: `确定要删除成员"${member.name}"吗？`,
      success: (res) => {
        if (res.confirm) {
          removeFamilyMember(member.id);
          Taro.showToast({ title: '删除成功', icon: 'success' });
          console.log('[FamilyMembers] Member deleted', { memberId: member.id });
        }
      }
    });
  };

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  const handleGenderChange = (gender: '男' | '女') => {
    setFormData((prev) => ({
      ...prev,
      gender
    }));
  };

  const handleRelationSelect = (relation: string) => {
    setFormData((prev) => ({
      ...prev,
      relation
    }));
  };

  const handleSubmit = () => {
    if (!formData.name.trim()) {
      Taro.showToast({ title: '请输入姓名', icon: 'none' });
      return;
    }
    if (!formData.relation) {
      Taro.showToast({ title: '请选择关系', icon: 'none' });
      return;
    }
    if (!formData.phone.trim()) {
      Taro.showToast({ title: '请输入手机号', icon: 'none' });
      return;
    }
    if (!/^1[3-9]\d{9}$/.test(formData.phone)) {
      Taro.showToast({ title: '请输入正确的手机号', icon: 'none' });
      return;
    }
    if (!formData.age || isNaN(Number(formData.age)) || Number(formData.age) <= 0) {
      Taro.showToast({ title: '请输入有效年龄', icon: 'none' });
      return;
    }

    const memberData = {
      name: formData.name.trim(),
      relation: formData.relation,
      phone: formData.phone.trim(),
      gender: formData.gender,
      age: Number(formData.age),
      avatar: `https://picsum.photos/seed/${formData.name}/100/100`
    };

    if (editingMember) {
      updateFamilyMember(editingMember.id, memberData);
      Taro.showToast({ title: '修改成功', icon: 'success' });
      console.log('[FamilyMembers] Member updated', { memberId: editingMember.id });
    } else {
      addFamilyMember(memberData);
      Taro.showToast({ title: '添加成功', icon: 'success' });
      console.log('[FamilyMembers] Member added', { name: memberData.name });
    }

    setShowModal(false);
  };

  const handleCancel = () => {
    setShowModal(false);
    setEditingMember(null);
    setFormData(defaultFormData);
  };

  const handleMemberSelect = (memberId: string) => {
    if (!selectMode) return;
    
    setSelectedMembers((prev) => {
      const isSelected = prev.includes(memberId);
      if (isSelected) {
        return prev.filter((id) => id !== memberId);
      } else {
        return [...prev, memberId];
      }
    });
  };

  const handleConfirmSelect = () => {
    if (selectedMembers.length === 0) {
      Taro.showToast({ title: '请选择家庭成员', icon: 'none' });
      return;
    }
    const selectedNames = familyMembers
      .filter((m) => selectedMembers.includes(m.id))
      .map((m) => m.name)
      .join('、');
    
    Taro.setStorageSync('selectedFamilyMembers', selectedMembers);
    Taro.showToast({ title: `已选择${selectedMembers.length}人`, icon: 'success' });
    
    setTimeout(() => {
      Taro.navigateBack();
    }, 500);
    
    console.log('[FamilyMembers] Selected members', { memberIds: selectedMembers, names: selectedNames });
  };

  const handleBack = () => {
    Taro.navigateBack();
  };

  return (
    <View className={styles.pageContainer}>
      <View className={styles.header}>
        <View className={styles.backBtn} onClick={handleBack}>
          <Text className={styles.backIcon}>←</Text>
        </View>
        <Text className={styles.title}>家庭成员</Text>
        <View className={styles.placeholder} />
      </View>

      {selectMode && (
        <View className={styles.selectTip}>
          <Text className={styles.selectTipText}>请选择一起运动的家庭成员</Text>
        </View>
      )}

      <ScrollView className={styles.memberList} scrollY>
        {familyMembers.length === 0 ? (
          <View className={styles.emptyState}>
            <Text className={styles.emptyIcon}>👨‍👩‍👧‍👦</Text>
            <Text className={styles.emptyText}>暂无家庭成员</Text>
            <Text className={styles.emptyTip}>点击下方按钮添加家庭成员</Text>
          </View>
        ) : (
          familyMembers.map((member) => (
            <View
              key={member.id}
              className={classnames(
                styles.memberCard,
                selectMode && selectedMembers.includes(member.id) && styles.selected
              )}
              onClick={() => handleMemberSelect(member.id)}
            >
              <Image className={styles.avatar} src={member.avatar} mode='aspectFill' />
              <View className={styles.memberInfo}>
                <View className={styles.memberHeader}>
                  <Text className={styles.memberName}>{member.name}</Text>
                  <View className={styles.memberTags}>
                    <Text className={styles.relationTag}>{member.relation}</Text>
                    <Text className={styles.genderTag}>{member.gender}</Text>
                    <Text className={styles.ageTag}>{member.age}岁</Text>
                  </View>
                </View>
                <Text className={styles.memberPhone}>📱 {member.phone}</Text>
                <Text className={styles.memberStats}>累计预约 {member.totalBookings} 次</Text>
              </View>
              {!selectMode && (
                <View className={styles.memberActions}>
                  <Button className={styles.editBtn} onClick={(e) => { e.stopPropagation(); handleEdit(member); }}>
                    编辑
                  </Button>
                  <Button className={styles.deleteBtn} onClick={(e) => { e.stopPropagation(); handleDelete(member); }}>
                    删除
                  </Button>
                </View>
              )}
              {selectMode && selectedMembers.includes(member.id) && (
                <View className={styles.checkIcon}>
                  <Text className={styles.checkText}>✓</Text>
                </View>
              )}
            </View>
          ))
        )}
      </ScrollView>

      <View className={styles.footer}>
        {selectMode && (
          <Button 
            className={classnames(styles.confirmBtn, selectedMembers.length === 0 && styles.disabled)}
            disabled={selectedMembers.length === 0}
            onClick={handleConfirmSelect}
          >
            确认选择（{selectedMembers.length}人）
          </Button>
        )}
        {!selectMode && (
          <Button className={styles.addBtn} onClick={handleAdd}>
            + 添加家庭成员
          </Button>
        )}
      </View>

      {showModal && (
        <Mask className={styles.mask} onClick={handleCancel}>
          <View className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <View className={styles.modalHeader}>
              <Text className={styles.modalTitle}>{editingMember ? '编辑成员' : '添加成员'}</Text>
            </View>

            <ScrollView className={styles.modalContent} scrollY>
              <View className={styles.formItem}>
                <Text className={styles.formLabel}>姓名 <Text className={styles.required}>*</Text></Text>
                <Input
                  className={styles.formInput}
                  placeholder='请输入姓名'
                  value={formData.name}
                  onInput={(e) => handleInputChange('name', e.detail.value)}
                  maxlength={20}
                />
              </View>

              <View className={styles.formItem}>
                <Text className={styles.formLabel}>与您的关系 <Text className={styles.required}>*</Text></Text>
                <View className={styles.relationOptions}>
                  {relationOptions.map((relation) => (
                    <View
                      key={relation}
                      className={classnames(
                        styles.relationOption,
                        formData.relation === relation && styles.relationSelected
                      )}
                      onClick={() => handleRelationSelect(relation)}
                    >
                      <Text className={styles.relationText}>{relation}</Text>
                    </View>
                  ))}
                </View>
              </View>

              <View className={styles.formItem}>
                <Text className={styles.formLabel}>手机号 <Text className={styles.required}>*</Text></Text>
                <Input
                  className={styles.formInput}
                  placeholder='请输入手机号'
                  type='number'
                  value={formData.phone}
                  onInput={(e) => handleInputChange('phone', e.detail.value)}
                  maxlength={11}
                />
              </View>

              <View className={styles.formItem}>
                <Text className={styles.formLabel}>性别 <Text className={styles.required}>*</Text></Text>
                <View className={styles.genderOptions}>
                  <View
                    className={classnames(
                      styles.genderOption,
                      formData.gender === '男' && styles.genderSelected
                    )}
                    onClick={() => handleGenderChange('男')}
                  >
                    <Text className={styles.genderText}>👨 男</Text>
                  </View>
                  <View
                    className={classnames(
                      styles.genderOption,
                      formData.gender === '女' && styles.genderSelected
                    )}
                    onClick={() => handleGenderChange('女')}
                  >
                    <Text className={styles.genderText}>👩 女</Text>
                  </View>
                </View>
              </View>

              <View className={styles.formItem}>
                <Text className={styles.formLabel}>年龄 <Text className={styles.required}>*</Text></Text>
                <Input
                  className={styles.formInput}
                  placeholder='请输入年龄'
                  type='number'
                  value={formData.age}
                  onInput={(e) => handleInputChange('age', e.detail.value)}
                  maxlength={3}
                />
              </View>
            </ScrollView>

            <View className={styles.modalFooter}>
              <Button className={styles.cancelBtn} onClick={handleCancel}>
                取消
              </Button>
              <Button className={styles.submitBtn} onClick={handleSubmit}>
                {editingMember ? '保存修改' : '确认添加'}
              </Button>
            </View>
          </View>
        </Mask>
      )}
    </View>
  );
};

export default FamilyMembersPage;
