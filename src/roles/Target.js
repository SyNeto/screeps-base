/**
 * Target class.
 * 
 * This class is used to represent a valid target for a creep.
 * It can be a Structure, Resource or RoomPosition.
 */
export default class Target {
  /**
   * @param { (Structure | Resource | RoomPosition) } target - The target Object or Room position.
   */
  constructor(target) {
    const isStructure = target instanceof Structure;
    const isResource = target instanceof Resource;
    const isRoomPos = target instanceof RoomPosition;

    if(!isStructure && !isResource && !isRoomPos) {
      throw new Error('Target must be a Structure, Resource or RoomPosition');
    }

    this._target = target;

    if(isStructure || isResource) {
      this._targetId = target.id;
      this._pos = target.pos;
      this._type = isStructure ? 'structure' : 'resource';
    } else if(isRoomPos) {
      this._targetId = null;
      this._pos = target;
      this._type = 'room-position';
    }
  }

  /**
   * Get the target type.
   * @type {'structure' | 'resource' | 'room-position'}
   */
  get type() {
    return this._type;
  }

  /** 
   * Get the Room position of the target.
   * @type {RoomPosition} The target position.
   */
  get position() {
    return this._pos;
  }

  /**
   * 
   * @returns {string} A serialized version of the target.
   */
  serialize() {
    return JSON.stringify({
      id: this._targetId,
      type: this._type,
      pos: {
        x: this._pos.x,
        y: this._pos.y,
        roomName: this._pos.roomName,
      }
    });
  }

  /**
   * @param {string} data - The serialized target data. 
   */
  static deserialize(data) {
    const parsed = typeof data == 'string' ? JSON.parse(data) : data;
    const pos = new RoomPosition(parsed.pos.x, parsed.pos.y, parsed.pos.roomName);
    const obj = parsed.id ? Game.getObjectById(parsed.id) : pos;
    return new Target(obj);
  }
}
